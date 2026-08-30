import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  CheckCircle2,
  Loader2,
  MessageCircle,
  Send,
  X,
} from 'lucide-react'
import { useInquiry } from '../context/InquiryContext.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { COMPANY } from '../data/company.js'
import {
  BUDGET_KEYS,
  CONTACT_METHOD_KEYS,
  COUNTRY_CODES,
  TRIP_TYPE_KEYS,
  EMPTY_FIELDS,
  buildWhatsAppMessage,
} from '../data/inquiry.js'

// Configurable backend endpoint. Set via Vite env var, otherwise the form
// relies on the WhatsApp fallback. Never expose real keys in frontend code.
const API_ENDPOINT = import.meta.env.VITE_INQUIRY_API_URL || ''

const inputBase =
  'w-full rounded-xl border border-sand-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-500/50 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'
const labelBase = 'mb-1.5 block text-sm font-semibold text-navy-900'
const errorCls = 'mt-1.5 text-xs font-medium text-red-600'

function Field({ label, htmlFor, error, required, children, hint }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelBase}>
        {label}
        {required && <span className="text-brand-600" aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-500">{hint}</p>}
      {error && <p className={errorCls} role="alert">{error}</p>}
    </div>
  )
}

export default function InquiryForm() {
  const { open, prefill, closeInquiry } = useInquiry()
  const reduce = useReducedMotion()
  const { t } = useLocale()

  const waLabels = useMemo(
    () => ({
      empty: t('wa.empty'),
      intro: t('wa.intro'),
      name: t('wa.name'),
      destination: t('wa.destination'),
      departureCity: t('wa.departureCity'),
      travelDates: t('wa.travelDates'),
      adults: t('wa.adults'),
      children: t('wa.children'),
      tripType: t('wa.tripType'),
      budget: t('wa.budget'),
      requirements: t('wa.requirements'),
    }),
    [t]
  )

  const initial = useMemo(
    () => ({
      ...EMPTY_FIELDS,
      destination: prefill.destination || '',
      tripType: prefill.tripType || '',
    }),
    [prefill]
  )

  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | submitting | success

  // Reset form state each time the modal opens (adjust state during render —
  // React's recommended pattern, avoids a cascading setState in an effect).
  const [prevOpen, setPrevOpen] = useState(open)
  if (open && !prevOpen) {
    setValues({
      ...EMPTY_FIELDS,
      destination: prefill.destination || '',
      tripType: prefill.tripType || '',
    })
    setErrors({})
    setStatus('idle')
  }
  if (prevOpen !== open) setPrevOpen(open)

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeInquiry()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, closeInquiry])

  const update = (field, value) => {
    setValues((v) => ({ ...v, [field]: value }))
    setErrors((e) => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const e = {}
    if (!values.name.trim()) e.name = t('form.errors.name')
    if (!values.phone.trim()) e.phone = t('form.errors.phone')
    else if (!/^[0-9\s\-+()]{7,15}$/.test(values.phone.trim()))
      e.phone = t('form.errors.phoneValid')
    if (values.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
      e.email = t('form.errors.email')
    if (!values.destination.trim()) e.destination = t('form.errors.destination')
    if (!values.travelDates.trim()) e.travelDates = t('form.errors.travelDates')
    if (!values.tripType) e.tripType = t('form.errors.tripType')
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length > 0) {
      const first = document.querySelector('[aria-invalid="true"]')
      first?.focus()
      return
    }
    setStatus('submitting')

    const message = buildWhatsAppMessage(values, waLabels)

    if (API_ENDPOINT) {
      try {
        await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...values, message }),
        })
      } catch {
        // Backend is best-effort; the WhatsApp channel below is the guaranteed path.
      }
    }

    // Optional WhatsApp fallback: open WhatsApp with the structured message.
    const whatsappUrl = `${COMPANY.whatsappUrl}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer')

    setStatus('success')
  }

  const waLink = useMemo(() => {
    const message = buildWhatsAppMessage(values, waLabels)
    return `${COMPANY.whatsappUrl}?text=${encodeURIComponent(message)}`
  }, [values, waLabels])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[60] flex overflow-y-auto bg-navy-900/70 p-4 backdrop-blur-sm"
          onClick={closeInquiry}
          role="dialog"
          aria-modal="true"
          aria-label={t('form.dialogLabel')}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto w-full max-w-2xl rounded-3xl bg-cream-50 p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={closeInquiry}
              aria-label={t('form.closeForm')}
              className="absolute end-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-600 hover:bg-sand-100 hover:text-navy-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {status === 'success' ? (
              <div className="py-10 text-center" aria-live="polite">
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600"
                >
                  <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                </motion.div>
                <h2 className="mt-6 font-display text-3xl font-semibold text-navy-900">
                  {t('form.successTitle')}
                </h2>
                <p className="mx-auto mt-3 max-w-md text-ink-600">
                  {API_ENDPOINT ? t('form.successBackend') : t('form.successWhatsApp')}
                </p>
                <p className="mt-3 text-sm text-ink-500">{t('form.successNote')}</p>
                <button
                  type="button"
                  onClick={closeInquiry}
                  className="mt-8 rounded-full bg-brand-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  {t('form.done')}
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-display text-3xl font-semibold text-navy-900">
                  {t('form.title')}
                </h2>
                <p className="mt-2 text-sm text-ink-600">
                  {t('form.description')}
                  {prefill.packageTitle && (
                    <span className="mt-1 block font-semibold text-brand-600">
                      {t('form.interestedIn')} {prefill.packageTitle}
                    </span>
                  )}
                </p>

                <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t('form.fullName')} htmlFor="inq-name" required error={errors.name}>
                      <input
                        id="inq-name"
                        className={`${inputBase} ${errors.name ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                        value={values.name}
                        onChange={(ev) => update('name', ev.target.value)}
                        placeholder={t('form.placeholderName')}
                        autoComplete="name"
                        aria-invalid={!!errors.name}
                        dir="auto"
                      />
                    </Field>

                    <Field label={t('form.email')} htmlFor="inq-email" error={errors.email}>
                      <input
                        id="inq-email"
                        type="email"
                        className={`${inputBase} ${errors.email ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                        value={values.email}
                        onChange={(ev) => update('email', ev.target.value)}
                        placeholder="you@email.com"
                        autoComplete="email"
                        aria-invalid={!!errors.email}
                        dir="auto"
                      />
                    </Field>
                  </div>

                  <Field label={t('form.phone')} htmlFor="inq-phone" required error={errors.phone}>
                    <div className="flex gap-2">
                      <select
                        aria-label={t('form.countryCode')}
                        className="w-36 shrink-0 rounded-xl border border-sand-300 bg-white px-2 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                        value={values.countryCode}
                        onChange={(ev) => update('countryCode', ev.target.value)}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <input
                        id="inq-phone"
                        type="tel"
                        className={`${inputBase} ${errors.phone ? 'border-red-400 focus:border-red-400 focus:ring-red-400/20' : ''}`}
                        value={values.phone}
                        onChange={(ev) => update('phone', ev.target.value)}
                        placeholder="50 123 4567"
                        autoComplete="tel"
                        aria-invalid={!!errors.phone}
                        dir="ltr"
                      />
                    </div>
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t('form.destination')} htmlFor="inq-dest" required error={errors.destination}>
                      <input
                        id="inq-dest"
                        className={`${inputBase} ${errors.destination ? 'border-red-400 focus:border-red-400' : ''}`}
                        value={values.destination}
                        onChange={(ev) => update('destination', ev.target.value)}
                        placeholder={t('form.placeholderDestination')}
                        aria-invalid={!!errors.destination}
                        dir="auto"
                      />
                    </Field>
                    <Field label={t('form.departureCity')} htmlFor="inq-depart" error={errors.departureCity}>
                      <input
                        id="inq-depart"
                        className={inputBase}
                        value={values.departureCity}
                        onChange={(ev) => update('departureCity', ev.target.value)}
                        placeholder={t('form.placeholderDeparture')}
                        dir="auto"
                      />
                    </Field>
                  </div>

                  <Field label={t('form.travelDates')} htmlFor="inq-dates" required error={errors.travelDates}>
                    <input
                      id="inq-dates"
                      className={`${inputBase} ${errors.travelDates ? 'border-red-400 focus:border-red-400' : ''}`}
                      value={values.travelDates}
                      onChange={(ev) => update('travelDates', ev.target.value)}
                      placeholder={t('form.placeholderDates')}
                      aria-invalid={!!errors.travelDates}
                      dir="auto"
                    />
                  </Field>

                  <div className="grid grid-cols-2 gap-5">
                    <Field label={t('form.adults')} htmlFor="inq-adults">
                      <input
                        id="inq-adults"
                        type="number"
                        min="1"
                        className={inputBase}
                        value={values.adults}
                        onChange={(ev) => update('adults', Number(ev.target.value))}
                      />
                    </Field>
                    <Field label={t('form.children')} htmlFor="inq-children">
                      <input
                        id="inq-children"
                        type="number"
                        min="0"
                        className={inputBase}
                        value={values.children}
                        onChange={(ev) => update('children', Number(ev.target.value))}
                      />
                    </Field>
                  </div>

                  <Field label={t('form.tripType')} htmlFor="inq-triptype" required error={errors.tripType}>
                    <select
                      id="inq-triptype"
                      className={`${inputBase} ${errors.tripType ? 'border-red-400 focus:border-red-400' : ''}`}
                      value={values.tripType}
                      onChange={(ev) => update('tripType', ev.target.value)}
                      aria-invalid={!!errors.tripType}
                    >
                      <option value="" disabled>
                        {t('form.selectTripType')}
                      </option>
                      {TRIP_TYPE_KEYS.map((key) => (
                        <option key={key} value={t(`tripType.${key}`)}>
                          {t(`tripType.${key}`)}
                        </option>
                      ))}
                    </select>
                  </Field>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label={t('form.budget')} htmlFor="inq-budget">
                      <select
                        id="inq-budget"
                        className={inputBase}
                        value={values.budget}
                        onChange={(ev) => update('budget', ev.target.value)}
                      >
                        <option value="" disabled>
                          {t('form.selectRange')}
                        </option>
                        {BUDGET_KEYS.map((key) => (
                          <option key={key} value={t(`budget.${key}`)}>
                            {t(`budget.${key}`)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t('form.contactMethod')} htmlFor="inq-contact">
                      <select
                        id="inq-contact"
                        className={inputBase}
                        value={values.contactMethod}
                        onChange={(ev) => update('contactMethod', ev.target.value)}
                      >
                        {CONTACT_METHOD_KEYS.map((key) => (
                          <option key={key} value={t(`contactMethod.${key}`)}>
                            {t(`contactMethod.${key}`)}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>

                  <Field label={t('form.additionalReq')} htmlFor="inq-req" hint={t('form.requirementsHint')}>
                    <textarea
                      id="inq-req"
                      rows={3}
                      className={inputBase}
                      value={values.requirements}
                      onChange={(ev) => update('requirements', ev.target.value)}
                      dir="auto"
                    />
                  </Field>

                  <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-lg hover:shadow-brand-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                          {t('form.sending')}
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" aria-hidden="true" />
                          {t('form.submitInquiry')}
                        </>
                      )}
                    </button>
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-sand-300 px-7 py-3.5 text-sm font-semibold text-navy-800 transition-colors hover:bg-sand-100"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      {t('form.whatsappChat')}
                    </a>
                  </div>
                  <p className="text-xs text-ink-500">{t('form.privacyNote')}</p>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}