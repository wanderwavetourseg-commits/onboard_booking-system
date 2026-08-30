// admin-bookings — admin-only: list, search, filter, view, cancel, refund,
// and CSV export of bookings.
import { adminClient, requireAdmin } from '../_shared/auth.ts';
import { error, handleCors, json } from '../_shared/config.ts';

const ALLOWED_STATUSES = new Set(['pending', 'payment_processing', 'paid', 'cancelled', 'failed', 'refunded']);

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;

  if (!(await requireAdmin(req))) return error('Unauthorized', 401);

  const db = adminClient();
  const url = new URL(req.url);
  const method = req.method;
  // Edge Function req.url.pathname is /<fn-name>[/<id>] (Supabase strips the
  // /functions/v1/ prefix). Drop the leading function name to get the id.
  const id = url.pathname.split('/').filter(Boolean).slice(1).join('/') ?? '';
  const q = url.searchParams;

  // ---- LIST with filters/search ----
  if (method === 'GET' && !id) {
    if (q.get('export') === 'csv') return exportCsv(db, q);

    let query = db
      .from('bookings')
      .select('*, packages(id, title, slug, destination)')
      .order('created_at', { ascending: false });

    const status = q.get('status');
    if (status && ALLOWED_STATUSES.has(status)) query = query.eq('status', status);

    const fromDate = q.get('from');
    const toDate = q.get('to');
    if (fromDate) query = query.gte('travel_date', fromDate);
    if (toDate) query = query.lte('travel_date', toDate);

    const search = q.get('search')?.trim();
    if (search) {
      query = query.or(
        `customer_name.ilike.%${search}%,customer_email.ilike.%${search}%,booking_reference.ilike.%${search}%`,
      );
    }

    const { data, error: qErr } = await query.limit(500);
    if (qErr) return error('Failed to load bookings.', 500);
    return json({ ok: true, bookings: data ?? [] });
  }

  // ---- GET ONE ----
  if (method === 'GET' && id) {
    const { data, error: qErr } = await db
      .from('bookings')
      .select('*, packages(id, title, slug, destination)')
      .eq('id', id)
      .maybeSingle();
    if (qErr || !data) return error('Booking not found.', 404);
    return json({ ok: true, booking: data });
  }

  // ---- CANCEL ----
  if (method === 'POST' && id && url.searchParams.get('action') === 'cancel') {
    const { data: b } = await db.from('bookings').select('status, stripe_payment_intent_id').eq('id', id).maybeSingle();
    if (!b) return error('Booking not found.', 404);
    if (b.status !== 'paid' && b.status !== 'pending' && b.status !== 'payment_processing') {
      return error(`Cannot cancel a booking with status "${b.status}".`, 409);
    }
    const { error: updErr } = await db.from('bookings').update({ status: 'cancelled', payment_status: 'cancelled' }).eq('id', id);
    if (updErr) return error('Could not cancel the booking.', 500);
    return json({ ok: true });
  }

  // ---- REFUND (controlled action) ----
  if (method === 'POST' && id && url.searchParams.get('action') === 'refund') {
    const { data: b } = await db.from('bookings').select('status, stripe_payment_intent_id, total_amount, currency, package_id').eq('id', id).maybeSingle();
    if (!b) return error('Booking not found.', 404);
    if (b.status !== 'paid' || !b.stripe_payment_intent_id) {
      return error('Only paid bookings with a payment intent can be refunded.', 409);
    }

    // Perform the refund via Stripe (best-effort, in test mode won't actually move money).
    const stripeSecret = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeSecret) return error('Stripe is not configured.', 500);
    const Stripe = (await import('npm:stripe@17')).default;
    const stripe = new Stripe(stripeSecret, { apiVersion: '2024-06-20' });

    try {
      await stripe.refunds.create({ payment_intent: b.stripe_payment_intent_id });
    } catch (refundErr) {
      console.error('[admin-bookings] refund error', refundErr);
      return error('Refund could not be processed. Check the Stripe payment and try again.', 500);
    }

    const { error: updErr } = await db.from('bookings').update({ status: 'refunded', payment_status: 'refunded' }).eq('id', id);
    if (updErr) return error('Could not mark the booking as refunded.', 500);
    return json({ ok: true });
  }

  return error('Method not allowed', 405);
});

async function exportCsv(db, q) {
  let query = db.from('bookings').select('*, packages(title)').order('created_at', { ascending: false });
  const status = q.get('status');
  if (status) query = query.eq('status', status);
  const { data, error: qErr } = await query.limit(5000);
  if (qErr) return error('Failed to export bookings.', 500);

  const rows = (data ?? []).map((b) => ({
    reference: b.booking_reference,
    customer_name: b.customer_name,
    customer_email: b.customer_email,
    customer_phone: b.customer_phone,
    package: b.packages?.title ?? '',
    travel_date: b.travel_date,
    travelers_count: b.travelers_count,
    total_amount: b.total_amount,
    currency: b.currency,
    status: b.status,
    payment_status: b.payment_status ?? '',
    stripe_payment_intent_id: b.stripe_payment_intent_id ?? '',
    created_at: b.created_at,
    customer_notes: b.customer_notes ?? '',
  }));

  const header = Object.keys(rows[0] ?? {});
  const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [header.map(escape).join(','), ...rows.map((r) => header.map((h) => escape(r[h])).join(','))].join('\r\n');

  return new Response(`\ufeff${csv}`, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="bookings.csv"',
      ...corsHeaders(),
    },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  };
}