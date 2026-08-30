import { Link } from 'react-router-dom'
import { XCircle } from 'lucide-react'
import AppHeader from '../components/layout/AppHeader.jsx'
import Footer from '../components/layout/Footer.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'

export default function BookingCancelled() {
  const { t } = useLocale()

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-sand-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <XCircle className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="mt-6 font-display text-3xl font-semibold text-navy-900">
            {t('booking.cancelledTitle')}
          </h1>
          <p className="mt-3 text-ink-600">{t('booking.cancelledSubtitle')}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/packages"
              className="inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
            >
              {t('booking.cancelledTryAgain')}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full border border-sand-300 px-6 py-3 text-sm font-semibold text-navy-800 hover:bg-sand-100"
            >
              {t('nav.backHome')}
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}