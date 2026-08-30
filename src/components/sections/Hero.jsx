import { motion } from 'framer-motion'
import { ArrowRight, MessageSquare } from 'lucide-react'
import Button from '../ui/Button.jsx'
import PlanYourTripButton from '../ui/PlanYourTripButton.jsx'
import ArrowIcon from '../ui/ArrowIcon.jsx'
import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

const heroImage =
  'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=2000&q=80'

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] },
  }),
}

function SearchPanel() {
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  const inputCls =
    'w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-sm text-cream-50 placeholder:text-cream-50/50 focus:border-white/40 focus:bg-white/15 focus:outline-none backdrop-blur-sm'
  const labelCls = 'mb-1 block text-[0.7rem] font-semibold uppercase tracking-wider text-cream-50/70'
  return (
    <motion.form
      custom={5}
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      aria-label={t('heroSearch.cta')}
      onSubmit={(e) => {
        e.preventDefault()
        const dest = e.currentTarget.elements['hero-dest'].value.trim()
        openInquiry({ destination: dest || undefined })
      }}
      className="grid gap-4 rounded-2xl border border-white/15 bg-navy-900/60 p-5 shadow-2xl backdrop-blur-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
    >
      <div>
        <label htmlFor="hero-dest" className={labelCls}>
          {t('heroSearch.destination')}
        </label>
        <input
          id="hero-dest"
          className={inputCls}
          placeholder={t('heroSearch.destinationPlaceholder')}
          autoComplete="off"
          dir="auto"
        />
      </div>
      <div>
        <label htmlFor="hero-dates" className={labelCls}>
          {t('heroSearch.dates')}
        </label>
        <input id="hero-dates" className={inputCls} type="date" />
      </div>
      <div>
        <label htmlFor="hero-travelers" className={labelCls}>
          {t('heroSearch.travelers')}
        </label>
        <input id="hero-travelers" className={inputCls} type="number" min="1" max="50" defaultValue="2" />
      </div>
      <div>
        <label htmlFor="hero-triptype" className={labelCls}>
          {t('heroSearch.tripType')}
        </label>
        <select id="hero-triptype" className={`${inputCls} appearance-none`} defaultValue="">
          <option value="" disabled>
            {t('heroSearch.selectType')}
          </option>
          {['customizedTrip', 'groupTour', 'honeymoon', 'familyHoliday', 'corporateTravel', 'luxuryEscape'].map(
            (key) => (
              <option key={key} value={t(`tripType.${key}`)}>
                {t(`tripType.${key}`)}
              </option>
            )
          )}
        </select>
      </div>
      <button
        type="submit"
        className="inline-flex h-[46px] items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-600 hover:shadow-lg"
      >
        {t('heroSearch.cta')}
        <ArrowRight className="h-4 w-4 rtl:hidden" aria-hidden="true" />
        <ArrowIcon className="h-4 w-4 hidden rtl:inline" />
      </button>
    </motion.form>
  )
}

export default function Hero() {
  const { t } = useLocale()
  return (
    <section id="home" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      {/* Background image */}
      <img
        src={heroImage}
        alt="A sweeping view of a world travel destination at golden hour"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
        fetchPriority="high"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-900/70 via-navy-900/40 to-navy-900/80" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pb-10 pt-36 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <motion.span
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mb-5 inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-cream-50 backdrop-blur-sm"
          >
            {t('hero.badge')}
          </motion.span>

          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="font-display text-5xl font-semibold leading-[1.05] text-cream-50 sm:text-6xl lg:text-7xl"
          >
            {t('hero.title')}{' '}
            <span className="italic text-sand-300">{t('hero.accent')}</span>
          </motion.h1>

          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-6 max-w-xl text-lg leading-relaxed text-cream-50/90 sm:text-xl"
          >
            {t('hero.subtitle')}
          </motion.p>

          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-8 flex flex-wrap gap-4"
          >
            <PlanYourTripButton variant="light" />
            <Button
              as="a"
              href="#packages"
              variant="secondary"
              className="text-cream-50 ring-cream-50/40 hover:bg-white/10 hover:ring-cream-50/70"
            >
              {t('common.explorePackages')}
            </Button>
          </motion.div>

          <motion.p
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="mt-8 inline-flex items-center gap-2 text-sm text-cream-50/80"
          >
            <MessageSquare className="h-4 w-4 text-sand-300" aria-hidden="true" />
            {t('hero.trust')}
          </motion.p>
        </div>

        <div className="mt-12">
          <SearchPanel />
        </div>
      </div>
    </section>
  )
}