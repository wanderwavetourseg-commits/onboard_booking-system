import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { Check, Clock, MapPin } from 'lucide-react'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import { PACKAGES } from '../../data/packages.js'
import { useLocale } from '../../i18n/LocaleContext.jsx'

function PackageCard({ pkg, index }) {
  const reduce = useReducedMotion()
  const { t } = useLocale()
  const copy = t(`packages.${pkg.id}`)

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-sand-200 bg-white shadow-sm transition-shadow duration-500 hover:shadow-2xl"
    >
      <Link to={`/packages/${pkg.id}`} className="block" aria-label={copy.title}>
        <div className="relative aspect-[3/2] overflow-hidden">
          <img
            src={pkg.image}
            alt={copy.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent" />
          <div className="absolute start-4 top-4 flex flex-col gap-2">
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-cream-50/90 px-3 py-1 text-xs font-semibold text-navy-900 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.destination}
            </span>
          </div>
          <div className="absolute end-4 top-4 rounded-full bg-navy-900/70 px-3 py-1 text-xs font-semibold text-cream-50 backdrop-blur-sm">
            {copy.tripType}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={`/packages/${pkg.id}`} className="block">
          <h3 className="font-display text-2xl font-semibold text-navy-900 transition-colors group-hover:text-brand-600">
            {copy.title}
          </h3>
        </Link>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.days}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-ink-600">{copy.description}</p>

        <ul className="mt-5 space-y-2">
          {copy.inclusions.map((inc) => (
            <li key={inc} className="flex items-center gap-2 text-sm text-ink-600">
              <Check className="h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
              {inc}
            </li>
          ))}
        </ul>

        <div className="mt-6 border-t border-sand-200 pt-5">
          {/* Pricing placeholder — no verified prices available yet. */}
          <p className="text-sm font-semibold text-navy-900">{t('packages.pricePlaceholder')}</p>
          <Link
            to={`/packages/${pkg.id}`}
            className="mt-4 block w-full rounded-full bg-brand-500 px-6 py-3 text-center text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-lg hover:shadow-brand-500/25"
          >
            {t('common.requestThisPackage')}
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

export default function Packages() {
  const { t } = useLocale()
  return (
    <section id="packages" className="bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t('packages.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
            {t('packages.heading')}
          </h2>
          <p className="mt-4 text-lg text-ink-600">{t('packages.description')}</p>
        </Reveal>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {PACKAGES.map((pkg, i) => (
            <PackageCard key={pkg.id} pkg={pkg} index={i} />
          ))}
        </div>

        <Reveal className="mt-12 text-center text-sm text-ink-500">{t('packages.note')}</Reveal>
      </div>
    </section>
  )
}