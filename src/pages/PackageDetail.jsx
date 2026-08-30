import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Loader2,
  MapPin,
  Users,
  X,
} from 'lucide-react'
import AppHeader from '../components/layout/AppHeader.jsx'
import Footer from '../components/layout/Footer.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { getPackageBySlug, formatPrice } from '../services/packagesService.js'
import PlanYourTripButton from '../components/ui/PlanYourTripButton.jsx'

export default function PackageDetail() {
  const { slug } = useParams()
  const { t } = useLocale()
  const [pkg, setPkg] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    getPackageBySlug(slug)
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
  }, [slug])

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

  if (error || !pkg) {
    return (
      <div className="min-h-screen bg-cream-50">
        <AppHeader />
        <div className="flex flex-col items-center justify-center px-6 py-32 text-center">
          <p className="font-display text-2xl font-semibold text-navy-900">
            {t('booking.errorTitle')}
          </p>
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

  const price = formatPrice(pkg.price, pkg.currency)

  return (
    <div className="min-h-screen bg-cream-50">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/packages"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-600 transition-colors hover:text-brand-600"
        >
          <ArrowLeft className="h-4 w-4 ltr:block rtl:hidden" aria-hidden="true" />
          <ArrowRight className="h-4 w-4 ltr:hidden rtl:block" aria-hidden="true" />
          {t('booking.backToList')}
        </Link>

        <div className="grid gap-8 lg:grid-cols-5">
          {/* Left: gallery + details */}
          <div className="lg:col-span-3">
            <div className="overflow-hidden rounded-3xl">
              {pkg.cover ? (
                <img
                  src={pkg.cover}
                  alt={pkg.title}
                  className="aspect-[16/9] w-full object-cover"
                />
              ) : (
                <div className="aspect-[16/9] w-full bg-sand-100" />
              )}
            </div>

            {pkg.gallery?.length > 1 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {pkg.gallery.map((g, i) => (
                  <img
                    key={i}
                    src={g}
                    alt={`${pkg.title} ${i + 1}`}
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                    loading="lazy"
                  />
                ))}
              </div>
            )}

            <div className="mt-8">
              <h1 className="font-display text-3xl font-semibold text-navy-900">{pkg.title}</h1>
              {pkg.demo && (
                <span className="mt-2 inline-block rounded-full bg-navy-900/10 px-3 py-1 text-xs font-semibold text-navy-800">
                  {t('booking.demoBadge')}
                </span>
              )}

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-600">
                {pkg.destination && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-brand-600" aria-hidden="true" /> {pkg.destination}
                  </span>
                )}
                {pkg.duration && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" /> {pkg.duration}
                  </span>
                )}
                {pkg.capacity && (
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-brand-600" aria-hidden="true" /> {t('booking.detailCapacity')}: {pkg.capacity}
                  </span>
                )}
              </div>

              {pkg.summary && <p className="mt-6 text-lg text-ink-700">{pkg.summary}</p>}
              {pkg.description && (
                <p className="mt-3 whitespace-pre-line text-ink-600">{pkg.description}</p>
              )}

              {pkg.itinerary?.length > 0 && (
                <section className="mt-10">
                  <h2 className="font-display text-2xl font-semibold text-navy-900">
                    {t('booking.detailItinerary')}
                  </h2>
                  <ol className="mt-4 space-y-4">
                    {pkg.itinerary.map((day, i) => (
                      <li key={i} className="flex gap-4 rounded-2xl border border-sand-200 bg-white p-4">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-500 font-display text-sm font-bold text-white">
                          {i + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-navy-900">
                            {day.title || `Day ${i + 1}`}
                          </p>
                          {day.description && (
                            <p className="mt-1 text-sm text-ink-600">{day.description}</p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <div className="mt-10 grid gap-6 sm:grid-cols-2">
                {pkg.included?.length > 0 && (
                  <section className="rounded-2xl border border-sand-200 bg-white p-5">
                    <h2 className="font-display text-lg font-semibold text-navy-900">
                      {t('booking.detailIncluded')}
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm text-ink-700">
                      {pkg.included.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                {pkg.excluded?.length > 0 && (
                  <section className="rounded-2xl border border-sand-200 bg-white p-5">
                    <h2 className="font-display text-lg font-semibold text-navy-900">
                      {t('booking.detailNotIncluded')}
                    </h2>
                    <ul className="mt-3 space-y-2 text-sm text-ink-700">
                      {pkg.excluded.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>

              {pkg.meetingPoint && (
                <section className="mt-8 rounded-2xl border border-sand-200 bg-white p-5">
                  <h2 className="font-display text-lg font-semibold text-navy-900">
                    {t('booking.detailMeeting')}
                  </h2>
                  <p className="mt-2 text-sm text-ink-600">{pkg.meetingPoint}</p>
                </section>
              )}
              {pkg.notes && (
                <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                  <h2 className="font-display text-lg font-semibold text-amber-900">
                    {t('booking.detailNotes')}
                  </h2>
                  <p className="mt-2 whitespace-pre-line text-sm text-amber-900">{pkg.notes}</p>
                </section>
              )}
            </div>
          </div>

          {/* Right: booking sticky card */}
          <aside className="lg:col-span-2">
            <div className="sticky top-24 rounded-3xl border border-sand-200 bg-white p-6 shadow-sm">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-ink-500">
                    {t('booking.fromPrice')}
                  </p>
                  {price ? (
                    <p className="font-display text-3xl font-bold text-brand-600">
                      {price} <span className="text-sm font-semibold text-ink-500">{pkg.currency}</span>
                    </p>
                  ) : (
                    <p className="font-display text-xl font-semibold text-ink-700">
                      {t('booking.customPricing')}
                    </p>
                  )}
                  {price && (
                    <p className="text-xs text-ink-500">{t('booking.detailPerTraveler')}</p>
                  )}
                </div>
                <PlanYourTripButton variant="primary" compact />
              </div>

              {price && (
                <Link
                  to={`/booking/${pkg.id}`}
                  className="mt-6 block w-full rounded-full bg-brand-500 px-6 py-3.5 text-center text-sm font-bold text-white shadow-lg shadow-brand-500/25 transition-all hover:-translate-y-0.5 hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {t('booking.bookNow')}
                </Link>
              )}

              <Link
                to="/packages"
                className="mt-3 block w-full rounded-full border border-sand-300 px-6 py-3 text-center text-sm font-semibold text-navy-800 transition-colors hover:bg-sand-100"
              >
                {t('booking.backToList')}
              </Link>

              <p className="mt-4 text-xs leading-relaxed text-ink-500">
                {t('booking.securePaymentNote')}
              </p>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}