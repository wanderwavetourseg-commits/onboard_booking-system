import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import AppHeader from '../components/layout/AppHeader.jsx'
import Footer from '../components/layout/Footer.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { getPackageById, formatPrice } from '../services/packagesService.js'
import { callFunction } from '../lib/functions.js'

const inputBase =
  'w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/50 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'
const labelBase = 'mb-1.5 block text-sm font-semibold text-navy-900'

function Field({ label, htmlFor, required, error, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelBase}>
        {label}
        {required && (
          <span className="text-brand-600" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export default function BookingPage() {
  const { packageId } = useParams()
  const { t } = useLocale()

  const [pkg, setPkg] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [values, setValues] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    travelers_count: 1,
    travel_date: '',
    customer_notes: '',
    terms_accepted: false,
    privacy_accepted: false,
  })
  const [fieldErrors, setFieldErrors] = useState({})

  useEffect(() => {
    let cancelled = false
    getPackageById(packageId)
      .then((data) => {
        if (!cancelled) {
          if (!data) setError('notfound')
          else setPkg(data)
        }
      })
      .catch(() => {
        if (!cancelled) setError('error')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [packageId])

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }))
    setFieldErrors((e) => ({ ...e, [name]: undefined }))
  }

  const today = useMemo(() => {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`
  }, [])

  function validate() {
    const e = {}
    if (values.customer_name.trim().length < 2) e.customer_name = t('booking.invalidName')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.customer_email.trim()))
      e.customer_email = t('booking.invalidEmail')
    if (values.customer_phone.trim().length < 7) e.customer_phone = t('booking.invalidPhone')

    const travelers = Number(values.travelers_count)
    if (!Number.isInteger(travelers) || travelers < 1) e.travelers_count = t('booking.invalidTravelers')
    else if (pkg.capacity && travelers > pkg.capacity)
      e.travelers_count = t('booking.maxTravelers').replace('{max}', String(pkg.capacity))

    if (!values.travel_date) e.travel_date = t('booking.invalidDate')
    else if (values.travel_date < today) e.travel_date = t('booking.pastDate')

    if (!values.terms_accepted) e.terms_accepted = t('booking.requiredTerms')
    if (!values.privacy_accepted) e.privacy_accepted = t('booking.requiredPrivacy')

    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (submitting) return // prevent duplicate submission
    const e = validate()
    setFieldErrors(e)
    if (Object.keys(e).length > 0) {
      const first = document.querySelector('[aria-invalid="true"]')
      first?.focus()
      return
    }

    setSubmitting(true)
    try {
      // 1) create booking (server-side validation + price)
      const res = await callFunction('create-booking', {
        body: {
          package_id: packageId,
          ...values,
          travel_date: values.travel_date,
        },
      })
      // 2) create Stripe Checkout session
      const session = await callFunction('stripe-checkout', {
        body: { booking_id: res.booking.id },
      })
      // 3) redirect to Stripe Checkout (external)
      window.location.assign(session.url)
    } catch (err) {
      setError(err.message || t('booking.errorBooking'))
      setSubmitting(false)
    }
  }

  // ---- loading ----
  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50">
        <AppHeader />
        <div className="flex h-[60vh] items-center justify-center gap-3 text-ink-600">
          <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
          {t('booking.loading')}
        </div>
      </div>
    )
  }

  // ---- missing / not found ----
  if (!pkg) {
    return (
      <div className="min-h-screen bg-cream-50">
        <AppHeader />
        <div className="flex flex-col items-center justify-center px-6 py-32 text-center">
          <p className="font-display text-2xl font-semibold text-navy-900">
            {t('booking.errorTitle')}
          </p>
          <p className="mt-2 text-ink-600">{t('booking.emptySubtitle')}</p>
          <Link
            to="/packages"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
          >
            <ArrowLeft className="h-4 w-4 ltr:block rtl:hidden" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 ltr:hidden rtl:block" aria-hidden="true" />
            {t('booking.backToList')}
          </Link>
        </div>
      </div>
    )
  }

  const price = pkg.price != null ? Number(pkg.price) : null
  const travelers = Math.max(1, Number(values.travelers_count) || 1)
  const total = price != null ? price * travelers : null

  return (
    <div className="min-h-screen bg-cream-50">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to={`/packages/${pkg.slug}`}
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4 ltr:block rtl:hidden" aria-hidden="true" />
          <ArrowRight className="h-4 w-4 ltr:hidden rtl:block" aria-hidden="true" />
          {t('booking.back')}
        </Link>

        <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="font-display text-3xl font-semibold text-navy-900">
            {t('booking.bookingFormTitle')}
          </h1>
          <p className="mt-2 text-sm text-ink-600">{t('booking.bookingFormSubtitle')}</p>

          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
            {/* selected package summary */}
            <div className="flex items-center gap-4 rounded-2xl border border-sand-200 bg-sand-50/60 p-4">
              {pkg.cover && (
                <img src={pkg.cover} alt="" className="h-16 w-24 rounded-xl object-cover" />
              )}
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-widest text-ink-500">
                  {t('booking.selectedPackage')}
                </p>
                <p className="truncate font-display text-lg font-semibold text-navy-900">
                  {pkg.title}
                </p>
                <p className="text-sm text-ink-600">
                  {pkg.destination}
                  {pkg.duration ? ` · ${pkg.duration}` : ''}
                </p>
              </div>
              {price != null && (
                <p className="ms-auto shrink-0 font-display text-lg font-bold text-brand-600">
                  {formatPrice(price, pkg.currency)}
                  <span className="block text-[0.65rem] font-medium text-ink-500">
                    {t('booking.detailPerTraveler')}
                  </span>
                </p>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label={t('booking.fullName')}
                htmlFor="bk-name"
                required
                error={fieldErrors.customer_name}
              >
                <input
                  id="bk-name"
                  className={inputBase}
                  value={values.customer_name}
                  onChange={(ev) => set('customer_name', ev.target.value)}
                  autoComplete="name"
                  aria-invalid={!!fieldErrors.customer_name}
                  dir="auto"
                />
              </Field>
              <Field
                label={t('booking.email')}
                htmlFor="bk-email"
                required
                error={fieldErrors.customer_email}
              >
                <input
                  id="bk-email"
                  type="email"
                  className={inputBase}
                  value={values.customer_email}
                  onChange={(ev) => set('customer_email', ev.target.value)}
                  placeholder="you@email.com"
                  autoComplete="email"
                  aria-invalid={!!fieldErrors.customer_email}
                  dir="ltr"
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <Field
                label={t('booking.phone')}
                htmlFor="bk-phone"
                required
                error={fieldErrors.customer_phone}
              >
                <input
                  id="bk-phone"
                  type="tel"
                  className={inputBase}
                  value={values.customer_phone}
                  onChange={(ev) => set('customer_phone', ev.target.value)}
                  autoComplete="tel"
                  aria-invalid={!!fieldErrors.customer_phone}
                  dir="ltr"
                />
              </Field>
              <Field
                label={t('booking.travelers')}
                htmlFor="bk-travelers"
                required
                error={fieldErrors.travelers_count}
              >
                <input
                  id="bk-travelers"
                  type="number"
                  min="1"
                  max={pkg.capacity ?? undefined}
                  className={inputBase}
                  value={values.travelers_count}
                  onChange={(ev) => set('travelers_count', ev.target.value)}
                  aria-invalid={!!fieldErrors.travelers_count}
                  dir="ltr"
                />
              </Field>
              <Field
                label={t('booking.travelDate')}
                htmlFor="bk-date"
                required
                error={fieldErrors.travel_date}
              >
                <input
                  id="bk-date"
                  type="date"
                  min={today}
                  className={inputBase}
                  value={values.travel_date}
                  onChange={(ev) => set('travel_date', ev.target.value)}
                  aria-invalid={!!fieldErrors.travel_date}
                  dir="ltr"
                />
              </Field>
            </div>

            <Field label={t('booking.notes')} htmlFor="bk-notes">
              <textarea
                id="bk-notes"
                rows={3}
                className={inputBase}
                value={values.customer_notes}
                onChange={(ev) => set('customer_notes', ev.target.value)}
                dir="auto"
              />
            </Field>

            {/* consents */}
            <div className="space-y-3 rounded-2xl border border-sand-200 bg-sand-50/60 p-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={values.terms_accepted}
                  onChange={(ev) => set('terms_accepted', ev.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-sand-300 text-brand-500 focus:ring-brand-500"
                  aria-invalid={!!fieldErrors.terms_accepted}
                />
                <span>{t('booking.terms')}</span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-800">
                <input
                  type="checkbox"
                  checked={values.privacy_accepted}
                  onChange={(ev) => set('privacy_accepted', ev.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-sand-300 text-brand-500 focus:ring-brand-500"
                  aria-invalid={!!fieldErrors.privacy_accepted}
                />
                <span>{t('booking.privacy')}</span>
              </label>
              {(fieldErrors.terms_accepted || fieldErrors.privacy_accepted) && (
                <p className="text-xs font-medium text-red-600" role="alert">
                  {fieldErrors.terms_accepted || fieldErrors.privacy_accepted}
                </p>
              )}
            </div>

            {/* total */}
            <div className="flex items-center justify-between border-t border-sand-200 pt-5">
              <span className="font-semibold text-navy-900">{t('booking.total')}</span>
              <span className="font-display text-3xl font-bold text-navy-900">
                {total != null ? (
                  <>
                    {formatPrice(total, pkg.currency)}
                    <span className="text-base font-semibold text-ink-500"> {pkg.currency}</span>
                  </>
                ) : (
                  <span className="text-base font-semibold text-ink-500">
                    {t('booking.customPricing')}
                  </span>
                )}
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || price == null}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {t('booking.bookingInProgress')}
                </>
              ) : (
                t('booking.continuePayment')
              )}
            </button>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  )
}