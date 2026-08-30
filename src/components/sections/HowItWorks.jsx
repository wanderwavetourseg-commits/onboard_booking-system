import { motion, useReducedMotion } from 'framer-motion'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

function Step({ step, index, total }) {
  const reduce = useReducedMotion()
  const isLast = index === total - 1
  return (
    <div className="relative flex flex-1 flex-col items-center px-4 text-center">
      {!isLast && (
        <div
          className="absolute left-[calc(50%+2.5rem)] right-[calc(-50%+2.5rem)] top-7 hidden h-px bg-sand-300 lg:block rtl:hidden"
          aria-hidden="true"
        />
      )}
      <motion.div
        initial={reduce ? false : { scale: 0.6, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-brand-500 bg-white font-display text-lg font-semibold text-brand-600 shadow-sm"
        aria-hidden="true"
      >
        {step.number}
      </motion.div>
      <Reveal className="mt-5">
        <h3 className="font-display text-xl font-semibold text-navy-900">{step.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.description}</p>
      </Reveal>
    </div>
  )
}

export default function HowItWorks() {
  const { t, isArabic } = useLocale()
  const stepsArray = t('process.steps')
  const total = stepsArray.length
  return (
    <section id="how-it-works" className="bg-cream-100 py-20 sm:py-28" dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t('process.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
            {t('process.heading')}
          </h2>
          <p className="mt-4 text-lg text-ink-600">{t('process.description')}</p>
        </Reveal>

        <div className="mt-16 flex flex-col gap-12 lg:flex-row lg:items-start">
          {stepsArray.map((step, i) => (
            <Step key={step.number} step={step} index={i} total={total} />
          ))}
        </div>
      </div>
    </section>
  )
}