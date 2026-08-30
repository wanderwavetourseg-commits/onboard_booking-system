import { motion, useReducedMotion } from 'framer-motion'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import ArrowIcon from '../ui/ArrowIcon.jsx'
import { EXPERIENCES } from '../../data/experiences.js'
import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

function ExperienceCard({ exp, index }) {
  const reduce = useReducedMotion()
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  const copy = t(`experiences.${exp.id}`)
  const large = exp.large
  const plan = () => openInquiry({ tripType: copy.title })
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden rounded-3xl border border-sand-200 shadow-sm hover:shadow-2xl transition-shadow duration-500 ${
        large ? 'col-span-2 aspect-[16/9] md:row-span-2' : 'aspect-[4/5]'
      }`}
    >
      <img
        src={exp.image}
        alt={copy.alt}
        loading="lazy"
        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/20 to-transparent" />
      <div
        className={`absolute inset-x-0 bottom-0 p-6 ${
          large ? 'md:p-8' : 'md:p-6'
        } text-cream-50`}
      >
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-sand-300">
          {t('experiences.signatureLabel')}
        </span>
        <h3
          className={`mt-2 font-display font-semibold ${
            large ? 'text-3xl md:text-4xl' : 'text-2xl'
          }`}
        >
          {copy.title}
        </h3>
        <p
          className={`mt-2 max-w-md text-sm leading-relaxed text-cream-50/85 ${
            large ? '' : 'hidden sm:block'
          }`}
        >
          {copy.description}
        </p>
        <button
          type="button"
          onClick={plan}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-sand-300 transition-colors hover:text-white"
        >
          {t('common.planThisStyle')}
          <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </button>
      </div>
    </motion.article>
  )
}

export default function Experiences() {
  const { t } = useLocale()
  return (
    <section id="experiences" className="bg-navy-900 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto mb-12 max-w-2xl text-center">
          <Eyebrow className="text-sand-300">{t('experiences.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-cream-50 sm:text-5xl">
            {t('experiences.heading')}
          </h2>
          <p className="mt-4 text-lg text-cream-50/70">{t('experiences.description')}</p>
        </Reveal>

        <div className="grid auto-rows-auto gap-6 md:grid-cols-3">
          {EXPERIENCES.map((exp, i) => (
            <ExperienceCard key={exp.id} exp={exp} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}