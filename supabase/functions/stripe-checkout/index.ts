// stripe-checkout — creates a Stripe Checkout Session for a pending booking.
// Price is always recomputed server-side from the Supabase package price.
import Stripe from 'npm:stripe@17';
import { error, handleCors, json, readJson } from '../_shared/config.ts';

const STRIPE_SECRET = Deno.env.get('STRIPE_SECRET_KEY')!;
const APP_URL = Deno.env.get('APP_URL') ?? 'http://localhost:5173';

const stripe = new Stripe(STRIPE_SECRET, { apiVersion: '2024-06-20' });

let _supa = null as any;
async function importNamedSupabase() {
  if (_supa) return _supa;
  _supa = await import('jsr:@supabase/supabase-js@2');
  return _supa;
}

async function adminClientFromEnv() {
  const { createClient } = await importNamedSupabase();
  return createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
}

Deno.serve(async (req: Request) => {
  try {
    return await handle(req);
  } catch (err) {
    console.error('[stripe-checkout] UNHANDLED', err);
    return error('Internal error.', 500);
  }
});

async function handle(req: Request) {
  const pre = handleCors(req);
  if (pre) return pre;
  if (req.method !== 'POST') return error('Method not allowed', 405);

  const body = await readJson(req) ?? {};
  const bookingId = (body.booking_id ?? '').toString();

  if (!bookingId) return error('Missing booking.', 400);

  const supabase = await adminClientFromEnv();
  const { data: booking, error: qErr } = await supabase
    .from('bookings')
    .select('*, packages(title, slug, destination)')
    .eq('id', bookingId)
    .single();
  if (qErr || !booking) return error('Booking not found.', 404);
  if (booking.status !== 'pending') {
    return error(
      booking.status === 'paid'
        ? 'This booking is already paid.'
        : 'This booking can no longer be paid. Please create a new booking.',
      409,
    );
  }

  const { data: pkg } = booking.packages ?? {};
  const total = Number(booking.total_amount);
  if (!Number.isFinite(total) || total <= 0) return error('Invalid booking amount.', 400);

  // Prices in the smallest currency unit (fils for AED).
  const unitAmount = Math.round(total * 100);

  // Idempotency key prevents duplicate Checkout sessions for this booking.
  const idemKey = `booking-${booking.id}`;

  try {
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      customer_email: booking.customer_email,
      line_items: [
        {
          price_data: {
            currency: (booking.currency ?? 'AED').toLowerCase(),
            product_data: {
              name: `${pkg?.title ?? 'Travel package'} — ${booking.travel_date}`,
              description: `${booking.travelers_count} traveler(s) · Reference ${booking.booking_reference}`,
              metadata: { booking_ref: booking.booking_reference },
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],
      metadata: {
        booking_id: booking.id,
        booking_ref: booking.booking_reference,
      },
      success_url: `${APP_URL}/booking/success?session_id={CHECKOUT_SESSION_ID}&booking=${booking.booking_reference}`,
      cancel_url: `${APP_URL}/booking/cancelled?booking=${booking.booking_reference}`,
      client_reference_id: booking.id,
      allow_promotion_codes: false,
      billing_address_collection: 'auto',
    }, { idempotencyKey: idemKey });

    // Mark the booking as payment_processing (transition out of pending so it
    // can't be paid twice; the webhook confirms actual payment).
    await supabase
      .from('bookings')
      .update({
        status: 'payment_processing',
        stripe_checkout_session_id: session.id,
      })
      .eq('id', booking.id);

    return json({ ok: true, url: session.url, session_id: session.id });
  } catch (err) {
    console.error('[stripe-checkout] error', err);
    return error('Could not start payment. Please try again.', 500);
  }
}