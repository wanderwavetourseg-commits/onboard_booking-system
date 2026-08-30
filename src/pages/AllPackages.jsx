import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Loader2, MapPin, Clock } from 'lucide-react'
import AppHeader from '../components/layout/AppHeader.jsx'
import Footer from '../components/layout/Footer.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { listPublishedPackages, formatPrice } from '../services/packagesService.js'

export default function AllPackages() {
  const { t } = useLocale()
  const [packages, setPackages] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    listPublishedPackages()
      .then((data) => {
        if (!cancelled) setPackages(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="min-h-screen bg-cream-50">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="font-semibold uppercase tracking-widest text-brand-600">
            {t('booking.pageEyebrow')}
          </p>
          <h1 className="font-display text-4xl font-semibold text-navy-900">
            {t('booking.allPackagesTitle')}
          </h1>
          <p className="mt-2 text-ink-600">{t('booking.allPackagesSubtitle')}</p>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-3 py-24 text-ink-600">
            <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
            {t('booking.loading')}
          </div>
        )}

        {!loading && error && (
          <div
            className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center text-red-700"
            role="alert"
          >
            <p className="font-semibold">{t('booking.errorTitle')}</p>
            <p className="mt-1 text-sm">{error}</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
            >
              {t('nav.backHome')}
            </Link>
          </div>
        )}

        {!loading && !error && packages && packages.length === 0 && (
          <div className="rounded-2xl border border-sand-300 bg-white px-5 py-24 text-center">
            <p className="font-display text-2xl font-semibold text-navy-900">
              {t('booking.emptyTitle')}
            </p>
            <p className="mt-2 text-ink-600">{t('booking.emptySubtitle')}</p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-full bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
            >
              {t('nav.backHome')}
            </Link>
          </div>
        )}

        {!loading && !error && packages && packages.length > 0 && (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {packages.map((pkg) => {
              const price = formatPrice(pkg.price, pkg.currency)
              return (
                <Link
                  key={pkg.slug}
                  to={`/packages/${pkg.slug}`}
                  className="group overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    {pkg.cover ? (
                      <img
                        src={pkg.cover}
                        alt={pkg.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <div className="h-full w-full bg-sand-100" />
                    )}
                    {pkg.featured && (
                      <span className="absolute top-3 start-3 rounded-full bg-brand-500 px-3 py-1 text-xs font-bold text-white">
                        {t('booking.featured')}
                      </span>
                    )}
                    {pkg.demo && (
                      <span className="absolute bottom-3 end-3 rounded-full bg-navy-900/80 px-3 py-1 text-xs font-semibold text-cream-50">
                        {t('booking.demoBadge')}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <h2 className="font-display text-xl font-semibold text-navy-900 transition-colors group-hover:text-brand-600">
                      {pkg.title}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-sm text-ink-600">{pkg.summary}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
                      {pkg.destination && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4" aria-hidden="true" /> {pkg.destination}
                        </span>
                      )}
                      {pkg.duration && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-4 w-4" aria-hidden="true" /> {pkg.duration}
                        </span>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-sand-200 pt-4">
                      <div>
                        {price ? (
                          <>
                            <span className="text-xs text-ink-500">{t('booking.fromPrice')}</span>
                            <p className="font-display text-xl font-bold text-brand-600">
                              {price} <span className="text-xs font-semibold text-ink-500">{pkg.currency}</span>
                            </p>
                          </>
                        ) : (
                          <p className="text-sm font-semibold text-ink-600">
                            {t('booking.customPricing')}
                          </p>
                        )}
                      </div>
                      <span className="rounded-full bg-navy-900 px-4 py-2 text-xs font-bold text-cream-50 transition-colors group-hover:bg-brand-500">
                        {t('booking.viewDetails')}
                      </span>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}