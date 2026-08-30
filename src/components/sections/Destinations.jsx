import { motion, useReducedMotion } from 'framer-motion'
import { Clock } from 'lucide-react'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import ArrowIcon from '../ui/ArrowIcon.jsx'
import { DESTINATIONS } from '../../data/destinations.js'
import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

function DestinationCard({ dest, index }) {
  const reduce = useReducedMotion()
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  const copy = t(`destinations.${dest.id}`)
  const explore = () => openInquiry({ destination: copy.name, tripType: copy.category })
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm transition-shadow duration-500 hover:shadow-2xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={dest.image}
          alt={copy.alt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent" />
        <span className="absolute start-4 top-4 rounded-full bg-cream-50/90 px-3 py-1 text-xs font-semibold text-navy-900 backdrop-blur-sm">
          {copy.category}
        </span>
      </div>

      <div className="p-6">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-2xl font-semibold text-navy-900">{copy.name}</h3>
          <span className="text-xs text-ink-500">{copy.country}</span>
        </div>

        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {t('destinations.suggested')} {copy.duration}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-ink-600">{copy.description}</p>

        <div className="mt-6 flex items-center justify-between">
          {/* No fake pricing shown. */}
          <button
            type="button"
            onClick={explore}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 transition-colors hover:text-brand-500"
          >
            {t('common.exploreDestination')}
            <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
          </button>
          <button
            type="button"
            onClick={explore}
            className="rounded-full border border-sand-300 px-4 py-1.5 text-xs font-semibold text-navy-800 transition-colors hover:bg-sand-100"
          >
            {t('common.requestQuote')}
          </button>
        </div>
      </div>
    </motion.article>
  )
}

export default function Destinations() {
  const { t } = useLocale()
  return (
    <section id="destinations" className="bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t('destinations.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
            {t('destinations.heading')}
          </h2>
          <p className="mt-4 text-lg text-ink-600">{t('destinations.description')}</p>
        </Reveal>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {DESTINATIONS.map((dest, i) => (
            <DestinationCard key={dest.id} dest={dest} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}