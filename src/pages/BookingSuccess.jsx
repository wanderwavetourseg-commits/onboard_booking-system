import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react'
import AppHeader from '../components/layout/AppHeader.jsx'
import Footer from '../components/layout/Footer.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { COMPANY } from '../data/company.js'

export default function BookingSuccess() {
  const { t } = useLocale()
  const [params] = useSearchParams()
  const [waiting, setWaiting] = useState(true)
  const sessionId = params.get('session_id') || ''
  const reference = params.get('booking') || ''

  // Success page reflects the Stripe redirect. Final confirmation is always the
  // verified webhook, so briefly show "processing" before the confirmation text.
  useEffect(() => {
    const timer = setTimeout(() => setWaiting(false), 2200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <AppHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-sand-200 bg-white p-8 text-center shadow-sm">
          {waiting ? (
            <div className="py-10">
              <Loader2 className="mx-auto h-12 w-12 animate-spin text-brand-600" aria-hidden="true" />
              <p className="mt-6 font-display text-xl font-semibold text-navy-900">
                {t('booking.bookingInProgress')}
              </p>
            </div>
          ) : (
            <>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600">
                <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
              </div>
              <h1 className="mt-6 font-display text-3xl font-semibold text-navy-900">
                {t('booking.successTitle')}
              </h1>
              <p className="mt-3 text-ink-600">{t('booking.successSubtitle')}</p>
              {reference && (
                <p className="mt-4 rounded-xl bg-sand-50 px-4 py-3 text-sm text-ink-700">
                  {t('booking.successReference')}:{' '}
                  <span className="font-bold text-navy-900">{reference}</span>
                </p>
              )}
              {sessionId && <p className="mt-2 break-all text-xs text-ink-500">Session: {sessionId}</p>}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  to="/packages"
                  className="inline-flex items-center justify-center rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white hover:bg-brand-600"
                >
                  {t('booking.continueShopping')}
                </Link>
                <a
                  href={`${COMPANY.whatsappUrl}?text=${encodeURIComponent(
                    reference ? `Hello! I have a question about my booking ${reference}.` : 'Hello! I have a question about my booking.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-sand-300 px-6 py-3 text-sm font-semibold text-navy-800 hover:bg-sand-100"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t('booking.successWhatsApp')}
                </a>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}