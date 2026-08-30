// stripe-webhook — verifies the raw signed payload from Stripe, then
// idempotently transitions a booking to paid ONLY from a verified
// checkout.session.completed event. Failed/expired sessions are handled too.
import Stripe from 'npm:stripe@17';

const STRIPE_SECRET = Deno.env.get('STRIPE_SECRET_KEY')!;
const STRIPE_WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET')!;
const stripe = new Stripe(STRIPE_SECRET, { apiVersion: '2024-06-20' });

let _supa = null as any;
async function getSupabase() {
  if (_supa) return _supa;
  _supa = await import('jsr:@supabase/supabase-js@2');
  return _supa;
}

async function adminClient() {
  const { createClient } = await getSupabase();
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'content-type, stripe-signature',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  };
}
function json(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders(), 'Content-Type': 'application/json', ...extra } });
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders() });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const signature = req.headers.get('stripe-signature') ?? '';
  const raw = await req.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(raw, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('[stripe-webhook] signature verification failed', err.message);
    return json({ error: 'Invalid signature' }, 400);
  }

  const db = await adminClient();

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      if (!bookingId) {
        console.warn('[stripe-webhook] completed session without booking_id, session', session.id);
        return json({ received: true, note: 'no booking_id — ignored' });
      }

      const paymentIntentId = (session.payment_intent as string) ?? null;
      const paidAt = new Date().toISOString();

      // Idempotency: only transition from pending/payment_processing to paid.
      // If already paid (duplicate event), we still return 200.
      const { data: existing, error: selErr } = await db
        .from('bookings')
        .select('id, status')
        .eq('id', bookingId)
        .single();
      if (selErr) return json({ error: 'Booking lookup failed' }, 500);

      if (existing?.status === 'paid') {
        return json({ received: true, note: 'already paid — idempotent no-op' });
      }

      const { error: updErr } = await db
        .from('bookings')
        .update({
          status: 'paid',
          payment_status: 'paid',
          stripe_payment_intent_id: paymentIntentId,
          paid_amount: session.amount_total ? session.amount_total / 100 : null,
          paid_at: paidAt,
        })
        .eq('id', bookingId)
        .eq('stripe_checkout_session_id', session.id)
        .in('status', ['pending', 'payment_processing']);

      if (updErr) {
        console.error('[stripe-webhook] update error', updErr);
        return json({ error: 'Booking update failed' }, 500);
      }

      notifyPayment(bookingId).catch((e) => console.error('[stripe-webhook] notify', e));
      return json({ received: true });
    }

    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId = session.metadata?.booking_id;
      if (bookingId) {
        // A session expired normally (never paid). Only cancel if still
        // payment_processing (i.e., not already paid via another path).
        await db
          .from('bookings')
          .update({ status: 'cancelled', payment_status: 'expired' })
          .eq('id', bookingId)
          .eq('status', 'payment_processing');
      }
      return json({ received: true });
    }

    default:
      // Ignore other event types.
      return json({ received: true });
  }
});

async function notifyPayment(bookingId: string) {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return;
  const db = await adminClient();
  const { data: b } = await db.from('bookings').select('*, packages(title)').eq('id', bookingId).single();
  if (!b) return;
  const { Resend } = await import('npm:resend@4');
  const from = Deno.env.get('RESEND_FROM_EMAIL') ?? 'Onboard Tours <info@onboard-tours.com>';
  const to = Deno.env.get('ADMIN_EMAIL') ?? 'info@onboard-tours.com';
  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;color:#0E1B2E">
    <h2 style="color:#E81046;margin:0 0 12px">Payment received</h2>
    <p>Booking <b>${b.booking_reference}</b> has been paid.</p>
    <table style="border-collapse:collapse;width:100%"><tbody>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Customer</td><td>${b.customer_name} (${b.customer_email})</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Package</td><td>${b.packages?.title ?? '—'}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Travel date</td><td>${b.travel_date}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Travelers</td><td>${b.travelers_count}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Paid</td><td>${b.total_amount} ${b.currency}</td></tr>
    </tbody></table>
  </div>`;
  await new Resend(key).emails.send({ from, to, subject: `Payment received for ${b.booking_reference}`, html });
}