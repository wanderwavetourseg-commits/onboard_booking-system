# Onboard Tours — Premium Landing Page

A premium, conversion-focused landing page for **Onboard Travel & Tourism**, a UAE-based
travel company. Built with **React + Vite + Tailwind CSS v4 + Framer Motion + Lucide React**.

Primary goals: convert visitors into qualified travel inquiries via a **trip inquiry form**
and **WhatsApp**, while feeling professional, trustworthy, and premium.

---

## Quick Start

```bash
npm install
npm run dev        # start dev server
npm run build      # production build → dist/
npm run preview    # preview the production build
npm run lint       # run oxlint
```

---

## Project Structure

```
src/
├── main.jsx / App.jsx        # App shell + section composition
├── index.css                 # Tailwind v4 theme, fonts, base + RTL styles
├── i18n/                     # Localization (EN + AR)
│   ├── LocaleContext.jsx     # context, t() helper, dir/lang wiring, persistence
│   └── translations.js       # ALL user-facing copy, keyed per locale
├── data/                     # STRUCTURAL data (ids, images, icons, hrefs) only
│   ├── company.js            # company info, nav, social links
│   ├── destinations.js       # destination ids + images
│   ├── services.js           # service ids + icons + action hrefs
│   ├── experiences.js        # signature experience ids + images
│   ├── packages.js           # package ids + images
│   ├── process.js            # constants only (step copy lives in i18n)
│   ├── gallery.js            # Instagram-style gallery ids + images
│   └── inquiry.js            # form option keys + WhatsApp message builder
├── context/InquiryContext.jsx# opens the inquiry modal with prefill
├── components/
│   ├── ui/                   # Button, Eyebrow, animations, PlanYourTripButton,
│   │                         # LanguageSwitcher, ArrowIcon, BrandIcons
│   ├── layout/               # Header, Footer, FloatingWhatsApp
│   ├── sections/             # Hero, Destinations, Services, Experiences,
│   │                         # WhyOnboard, HowItWorks, Packages, Testimonials,
│   │                         # InstagramGallery, ConversionCTA
│   └── InquiryForm.jsx       # modal form (validation, loading, success)
└── public/
    ├── logo/onboard-logo.png # your brand logo (already copied in)
    └── images/               # local images (see below)
```

## Where to put images

All image URLs are referenced from `src/data/*`. Place your real photos in:

- `public/images/destinations/*.webp`
- `public/images/packages/*.webp`
- `public/images/experiences/*.webp`
- `public/images/gallery/*.webp`

...or simply replace the URLs in the data files with your own (for example hosted images).
The current files reference placeholder remote images so the design renders immediately.

**Tip:** use `.webp` or `.avif` with sensible sizes for fast loading. Lazy loading is already
enabled for below-the-fold media.

## Brand logo

The logo you provided was copied to `public/logo/onboard-logo.png`. The `Logo` component
(`src/components/Logo.jsx`) default to a controlled text lockup so the header renders
correctly on both its transparent (over the dark hero) and solid (scrolled) states.

To show the real logo image: in `src/components/Logo.jsx` set `const useImage = true`. If the
logo doesn’t read well on one of the header states, provide a logo version with a suitable
background.

## Placeholder policy (important)

We do **not** invent unsupported facts. Until the business confirms real data, these remain
clearly-marked placeholders:

- **Pricing** → “Customized pricing available” (`translations.js` → `packages.pricePlaceholder`)
- **Reviews** → “Customer reviews will appear here.” (`src/data/company.js` → `TESTIMONIALS`)
- **Email / phone / address** → placeholder values in `src/data/company.js`

To go live with real content, edit the relevant file in `src/i18n/translations.js` and / or add
verified entries to `TESTIMONIALS` (see the shape expected in `Testimonials.jsx`).

## Trip inquiry form & backend

The form is in `src/components/InquiryForm.jsx`.

- It validates all required fields and shows accessible error messages, a loading state, and a
  success confirmation.
- On submit it **posts JSON to a configurable endpoint** and, as a fallback, **opens WhatsApp**
  with a pre-filled structured message.
- To enable the backend, create a `.env` file:

```
VITE_INQUIRY_API_URL=https://your-api.example.com/inquiries
```

Never put real API keys or private credentials in frontend code. If no endpoint is configured,
the form gracefully falls back to the WhatsApp channel.

## Customization

Most copy is centralized in `src/i18n/translations.js` (keyed in parallel `en` / `ar`
dictionaries). Structural data — ids, images, icons, links, option keys — lives in `src/data/*.js`.
Company contact details and social links (WhatsApp / Instagram) are in `src/data/company.js`.

Colors, fonts, and spacing tokens live in `src/index.css` under the `@theme` block.

## Accessibility & performance

- Semantic HTML5, visible focus states, keyboard-navigable menu and form
- Descriptive alt text, prefers-reduced-motion support
- SEO + Open Graph metadata in `index.html` and TravelAgency structured data in
  `src/components/Seo/StructuredData.jsx`
- Lazy-loaded images, smooth scrolling

## Language & RTL

A functional **EN / AR** switch (header + footer) is fully wired:

- `src/i18n/LocaleContext.jsx` provides the `LocaleProvider`, a dot-path `t(key)` helper, and
  sets `html.lang` / `html.dir` (`rtl` for Arabic). Selection persists in `localStorage`.
- All user-facing copy is duplicated in English and Arabic in `src/i18n/translations.js`.
- Arabic uses **IBM Plex Sans Arabic** (body) and **Reem Kufi** (display) via font fallbacks.
- RTL overrides in `src/index.css` neutralise `letter-spacing` / `text-transform` (which break
  Arabic letter-joining), and components use logical CSS properties (`start` / `end`, `ms-`,
  `me-`) plus a direction-aware `ArrowIcon` so arrows point the correct way.
- The WhatsApp message template and the inquiry form (labels, options, errors, success) are all
  localised.

Add another language by extending the `translations` object with a new locale key and updating
`LOCALES` in `LocaleContext.jsx`.

---

## Booking System (backend)

The site also includes a full **trip booking + payment + admin** backend, deployed as
**Supabase Edge Functions**. The admin area is passwordless (OTP via **Resend**) and payments
run through **Stripe Checkout**.

### Architecture

- **Frontend** — React/Vite SPA (public package browsing + booking + admin panel).
- **Supabase Edge Functions** (`supabase/functions/`) — the only code that touches the database
  and external services:
  - `admin-otp` / `admin-verify` / `admin-session-check` / `admin-logout` — passwordless admin auth
  - `admin-dashboard` / `admin-packages` / `admin-bookings` / `upload-image` — admin CRUD
  - `create-booking` — validates price/capacity and creates a booking
  - `stripe-checkout` — creates a Stripe Checkout session
  - `stripe-webhook` — confirms payment and marks the booking `paid`
- **Database** — tables `packages`, `bookings`, `admin_sessions`, `admin_otp_codes`,
  `package_images`, with **RLS** locking everything down to server-only access.
- **Admin auth** — OTP emailed via Resend; sessions are random tokens stored hashed with a TTL.

### Important security model

All mutations and reads of sensitive data go through the Edge Functions using the
`service_role` key. Anonymous/`anon` users **cannot** insert or modify `bookings`/`packages`
directly (RLS denies direct access) — they only browse published `packages` via the `anon` key.

### Deploying the backend

```bash
# 1. Link the project (once)
supabase link --project-ref <ref>

# 2. Apply migrations (once)
supabase db push

# 3. Set secrets: Stripe, Resend, app URL, admin email
supabase secrets set STRIPE_SECRET_KEY=<sk_live_...> \
  STRIPE_WEBHOOK_SECRET=<whsec_...> \
  RESEND_API_KEY=<re_...> \
  APP_URL=https://<your-domain> \
  ADMIN_EMAIL=<admin@example.com> \
  RESEND_FROM_EMAIL="Onboard Tours <info@example.com>"

# 4. Deploy the functions
supabase functions deploy --all --no-verify-jwt
```

### Stripe webhook

Point your Stripe webhook at `https://<ref>.supabase.co/functions/v1/stripe-webhook`
with the `checkout.session.completed` event. See `SETUP.md` for the full runbook, including
deployment gotchas and troubleshooting.

### Local setup

- Copy `.env.example` to `.env.local` and fill in the Supabase URL + anon key.
- `npm install && npm run dev` for local development.
