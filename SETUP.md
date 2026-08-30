# Onboard Tours — Booking System Setup

Backend: **Supabase** (Postgres + Edge Functions) · Payments: **Stripe Checkout** · Email: **Resend**
All server logic runs in Supabase Edge Functions (Deno). The browser only ever talks to
Supabase's public URL with the **anon** key and an Edge Function public endpoint.

---

## 0. Prerequisites

- Node 20+ (already installed) and Supabase CLI (installed globally: `supabase --version`)
- Accounts: [Supabase](https://supabase.com), [Stripe](https://stripe.com), [Resend](https://resend.com)

---

## 1. Create the Supabase project

1. https://supabase.com → **New project** → pick region nearest your customers.
2. Open **Settings → API** and copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`
3. Paste both into `.env.local` (already created).

> The **service_role** key and other secrets must **never** go into `.env.local`/
> frontend code. They are set as Supabase Edge Function secrets below.

---

## 2. Login & link the project

```bash
supabase login                          # opens browser, paste access token
supabase link --project-ref <PROJECT_REF>   # ref is the xxxxxxxx-xxxx-xxxx in the project URL
```

Each deploy command from here must run in `D:\onboard_landing_v2` (the repo root
containing `supabase/`).

---

## 3. Apply the database schema

```bash
supabase db push
```

This applies every `supabase/migrations/*.sql`:
- `000001_init_booking_system.sql` — `packages`, `bookings`, `admin_otp_codes`,
  `admin_sessions`, `package_images`, RLS policies, the
  `reserve_package_capacity` function, and the `package-photos` storage bucket.
- `000002_lockdown_functions.sql` — revoke default `PUBLIC` execute from
  `reserve_package_capacity` and `touch_updated_at`; only `service_role` may call
  capacity reservation (Edge Functions run as service_role).
- `000003_drop_admin_email_fn.sql` — drop the informational
  `is_authorized_admin_email()` SQL helper (the real admin check is in the Edge
  Functions), closing an anon-probe surface.

Verify in the dashboard's **Table Editor** that `packages` exists.

---

## 4. Set Edge Function secrets (server-only)

```bash
supabase secrets set SUPABASE_URL=<project-url>
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
```

> **Note:** `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected by
> Supabase into Edge Functions, and the CLI **skips** any name starting with
> `SUPABASE_` — you don't need to set these manually.

```bash
supabase secrets set STRIPE_SECRET_KEY=<sk_test_... or sk_live_...>
supabase secrets set STRIPE_WEBHOOK_SECRET=<whsec_...>       # from step 6
supabase secrets set RESEND_API_KEY=<re_...>
supabase secrets set RESEND_FROM_EMAIL="Onboard Tours <info@onboard-tours.com>"
supabase secrets set ADMIN_EMAIL=info@onboard-tours.com
supabase secrets set APP_URL=http://localhost:5173           # change to your production URL
```

**Email sender:** Resend requires a verified domain. Verify `onboard-tours.com`
in Resend → **Domains**, add the DNS records, then confirm the sender
`Onboard Tours <info@onboard-tours.com>` works in Resend → **Email → Test send**.

---

## 5. Deploy the Edge Functions

Deploy all functions (short-lived local folders are copied per function):

```bash
supabase functions deploy admin-otp --no-verify-jwt
supabase functions deploy admin-verify --no-verify-jwt
supabase functions deploy admin-session-check --no-verify-jwt
supabase functions deploy admin-logout --no-verify-jwt
supabase functions deploy admin-dashboard --no-verify-jwt
supabase functions deploy admin-packages --no-verify-jwt
supabase functions deploy admin-bookings --no-verify-jwt
supabase functions deploy upload-image --no-verify-jwt
supabase functions deploy create-booking --no-verify-jwt
supabase functions deploy stripe-checkout --no-verify-jwt
supabase functions deploy stripe-webhook --no-verify-jwt
```

> `--no-verify-jwt` is intentional: the auth happens **inside** the functions
> using your own admin session tokens, not Supabase Auth JWTs.

### Deployment gotchas (confirmed in production)

- **`stripe-checkout`:** the Supabase admin client helper is `async`; it MUST be
  awaited (`const supabase = await adminClientFromEnv()`). Missing `await` gives
  the cryptic `supabase.from is not a function` at runtime.
- **`stripe-webhook`:** with the `npm:stripe@17` import on Deno, the synchronous
  `constructEvent(...)` fails with
  `SubtleCryptoProvider cannot be used in a synchronous context`. Use
  `await stripe.webhooks.constructEventAsync(raw, signature, STRIPE_WEBHOOK_SECRET)`.
- After changing function secrets, **re-deploy** every function that reads them
  (secrets are read at cold start).
- **`admin-packages` / `admin-bookings` URL parsing:** Edge Function `req.url.pathname`
  is `/<fn-name>[/<id>]` (Supabase strips `/functions/v1/`). To get a trailing id
  use `url.pathname.split('/').filter(Boolean).slice(1).join('/')`. The old `.pop()`
  returned the function name itself on the list route, breaking LIST/CREATE.

---

## 6. Configure the Stripe webhook

1. Stripe Dashboard → **Developers → Webhooks → Add endpoint**.
2. Endpoint URL: `https://<project-ref>.supabase.co/functions/v1/stripe-webhook`
   (the fresh project is `qnddyhwjeehnzkalrbfz`).
3. Events to send: `checkout.session.completed`, `checkout.session.expired`.
4. Copy the signing secret (`whsec_...`) → `supabase secrets set STRIPE_WEBHOOK_SECRET=whsec_...` (step 4), then re-deploy `stripe-webhook`.
5. In Stripe, set the app's **customer portal / branding** if desired.

---

## 7. Test end-to-end (test mode)

Use Stripe test keys (`sk_test_...`) while developing.

1. Insert a published package in Supabase Table Editor:
   ```sql
   insert into public.packages
     (title, slug, summary, description, destination, price, capacity, is_published)
   values
     ('Dubai City Escape', 'dubai-city-escape', '1-day city tour', 'Explore old & new Dubai.',
      'Dubai, UAE', 349.00, 20, true);
   ```
2. Run `npm run dev`, open `http://localhost:5173/packages` → pick the package →
   fill the booking form → **Continue to payment**.
3. On Stripe Checkout use test card **4242 4242 4242 4242**, any future expiry,
   any CVC. Complete payment.
4. You should be redirected to `/booking/success?session_id=...&booking=OB-XXXXXX`, your
   inbox receives the admin "Payment received" mail, and
   `https://<ref>.supabase.co/functions/v1/admin-dashboard` (with a valid admin
   session) shows the paid booking.
5. **Stripe webhook retries**: Stripe Dashboard → Developers → Webhooks → "Send test
   webhook" / "Retry" to confirm `checkout.session.completed` is handled.

---

## 8. Admin access

- Authorized admin email (single source of truth): **`info@onboard-tours.com`**
- The admin dashboard is intentionally hidden behind a gateway: on the **new
  booking pages' header**, click the **logo 7 times within 3 seconds** →
  `/admin/login`. Or visit `/admin/login` directly.
- Login sends a 6-digit OTP to the admin email (Resend). The code expires in 10
  minutes; max 5 attempts; sessions last 12h and are HTTP-only + Secure.

---

## 9. Production

1. Set `supabase secrets set APP_URL=https://your-domain.com`.
2. Switch Stripe to **live** keys: replace `STRIPE_SECRET_KEY`, regenerate/point the
   webhook to the same URL, set a **new `STRIPE_WEBHOOK_SECRET`**, re-deploy `stripe-webhook`.
3. Build & host the frontend (Netlify/Vercel/Cloudflare) with:
   `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_STRIPE_PUBLISHABLE_KEY`
   (and `VITE_APP_URL`).
4. Create published packages via the admin dashboard (or seed SQL) — mark `is_demo=false`.
   The public `/packages` page only shows `is_published = true` rows.

---

## Security notes

- Only the **admin email** can log in; RLS + Edge Function gates enforce it server-side.
- OTPs are stored as SHA-256 hashes; session tokens are random and hashed at rest.
- Prices are recomputed server-side from DB **every** time — never trusted from the browser.
- Booking capacity is reserved atomically (`reserve_package_capacity`).
- **Rotate any keys that were ever pasted in chat.** Never paste live keys into
  repository files or chats for the future.