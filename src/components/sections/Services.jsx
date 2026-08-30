import { motion, useReducedMotion } from 'framer-motion'
import {
  Calendar,
  FileCheck,
  Heart,
  Plane,
  Route,
  Users,
} from 'lucide-react'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import ArrowIcon from '../ui/ArrowIcon.jsx'
import { SERVICES } from '../../data/services.js'
import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

const ICONS = {
  route: Route,
  users: Users,
  heart: Heart,
  'file-check': FileCheck,
  plane: Plane,
  calendar: Calendar,
}

function ServiceCard({ service, index }) {
  const Icon = ICONS[service.icon]
  const reduce = useReducedMotion()
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  const title = t(`services.${service.id}.title`)
  const actionLabel = t(service.actionKey)

  const handleAction = () => {
    if (service.href === '#packages') {
      window.location.hash = '#packages'
      return
    }
    openInquiry({ tripType: title })
  }

  return (
    <motion.button
      type="button"
      onClick={handleAction}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group flex h-full flex-col rounded-2xl border border-sand-200 bg-white p-7 text-left shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-sand-300 hover:shadow-xl"
      aria-label={`${title} — ${actionLabel}`}
    >
      <div className="mb-5 inline-flex h-13 w-13 items-center justify-center rounded-2xl bg-sand-100 p-3 text-brand-600 transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="font-display text-xl font-semibold text-navy-900">{title}</h3>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-600">
        {t(`services.${service.id}.description`)}
      </p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors group-hover:text-brand-500">
        {actionLabel}
        <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
      </span>
    </motion.button>
  )
}

export default function Services() {
  const { t } = useLocale()
  return (
    <section id="services" className="bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t('services.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
            {t('services.heading')}
          </h2>
          <p className="mt-4 text-lg text-ink-600">{t('services.description')}</p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <ServiceCard key={service.id} service={service} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}