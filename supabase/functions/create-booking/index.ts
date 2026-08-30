// create-booking — validates the booking server-side, computes price from the
// DB (never the browser), reserves capacity atomically, creates a pending
// booking, and returns a client_secret-ready booking reference for Stripe.
import {
  adminClient,
} from '../_shared/auth.ts';
import {
  bookingReference,
  computeTotal,
  getPublishedPackage,
  isPastDate,
  normalizeTravelDate,
  reserveCapacity,
  sanitizeFields,
  validEmail,
} from '../_shared/booking.ts';
import { error, handleCors, json, readJson } from '../_shared/config.ts';

// Rate limit: simple in-memory per-IP/email limiter (reset on function restart).
const recent: { key: string; at: number }[] = [];
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_WINDOW = 10;

function rateLimited(key: string): boolean {
  const now = Date.now();
  while (recent.length && now - recent[0].at > RATE_WINDOW_MS) recent.shift();
  const hits = recent.filter((r) => r.key === key).length;
  if (hits >= RATE_MAX_PER_WINDOW) return true;
  recent.push({ key, at: now });
  return false;
}

Deno.serve(async (req: Request) => {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'POST') return error('Method not allowed', 405);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  if (rateLimited(ip)) return error('Too many requests. Please try again shortly.', 429);

  const body = await readJson(req) ?? {};
  const packageId = (body.package_id ?? '').toString();

  if (!packageId) return error('Invalid package.', 400);

  const db = adminClient();
  const pkg = await getPublishedPackage(db, packageId);
  if (!pkg) return error('Package not found or unavailable.', 404);

  // ---- validate customer fields ----
  const fields = sanitizeFields(body);
  if (fields.name.length < 2) return error('Please provide your full name.', 400);
  if (!validEmail(fields.email)) return error('Please provide a valid email address.', 400);
  if (fields.phone.length < 7) return error('Please provide a valid phone number.', 400);
  if (!Number.isInteger(fields.travelers) || fields.travelers < 1) {
    return error('Number of travelers must be a positive whole number.', 400);
  }
  if (fields.travelers > pkg.capacity) {
    return error(`This package allows a maximum of ${pkg.capacity} travelers.`, 400);
  }
  if (!fields.agreed || !fields.privacy) {
    return error('You must accept the terms and the privacy policy.', 400);
  }

  const travelDate = normalizeTravelDate(body.travel_date);
  if (!travelDate) return error('Please provide a valid travel date.', 400);
  if (isPastDate(travelDate)) return error('Travel date cannot be in the past.', 400);

  // ---- server-side price ----
  const price = Number(pkg.price);
  const total = computeTotal(price, fields.travelers);

  // ---- atomic capacity reservation ----
  const reservation = await reserveCapacity(db, packageId, fields.travelers);
  if (!reservation.ok) return error(reservation.error ?? 'Capacity error.', 409);

  // ---- create pending booking ----
  const reference = bookingReference();
  const { data: inserted, error: insErr } = await db
    .from('bookings')
    .insert({
      booking_reference: reference,
      package_id: packageId,
      customer_name: fields.name,
      customer_email: fields.email,
      customer_phone: fields.phone,
      travelers_count: fields.travelers,
      travel_date: travelDate,
      customer_notes: fields.feesNote,
      subtotal: total,
      total_amount: total,
      currency: pkg.currency ?? 'AED',
      status: 'pending',
    })
    .select('*')
    .single();
  if (insErr) {
    console.error('[create-booking] insert error', insErr);
    return error('Could not create the booking. Please try again.', 500);
  }

  // Notify admin (best-effort; never blocks checkout).
  notifyAdminBooking(inserted).catch((e) => console.error('[create-booking] notify', e));

  return json({
    ok: true,
    booking: {
      id: inserted.id,
      reference: inserted.booking_reference,
      total: inserted.total_amount,
      currency: inserted.currency,
      package_id: inserted.package_id,
    },
  });
});

// Fire-and-forget notification to the admin email via Resend.
async function notifyAdminBooking(booking: Record<string, unknown>) {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return;
  const from = Deno.env.get('RESEND_FROM_EMAIL') ?? 'Onboard Tours <info@onboard-tours.com>';
  const { Resend } = await import('npm:resend@4');
  const resend = new Resend(key);
  const { data: pkg, error } = await adminClient()
    .from('packages')
    .select('title')
    .eq('id', booking.package_id)
    .single();
  const pkgTitle = pkg?.title ?? '—';
  if (error) console.error('[create-booking] pkg lookup for notify', error);

  const html = `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:12px;color:#0E1B2E">
    <h2 style="color:#E81046;margin:0 0 12px">New booking request</h2>
    <table style="border-collapse:collapse;width:100%"><tbody>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Reference</td><td>${booking.booking_reference}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Customer</td><td>${booking.customer_name} (${booking.customer_email}) +${booking.customer_phone}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Package</td><td>${pkgTitle}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Travel date</td><td>${booking.travel_date}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Travelers</td><td>${booking.travelers_count}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Total</td><td>${booking.total_amount} ${booking.currency}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Payment</td><td>${booking.status}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;color:#6b7280">Notes</td><td>${booking.customer_notes ?? '—'}</td></tr>
    </tbody></table>
  </div>`;
  await resend.emails.send({ from, to: [Deno.env.get('ADMIN_EMAIL') ?? 'info@onboard-tours.com'], subject: `New booking ${booking.booking_reference}`, html });
}