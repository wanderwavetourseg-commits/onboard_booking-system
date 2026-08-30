import { Sparkles, MessagesSquare, UsersRound, ShieldCheck } from 'lucide-react'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

const BENEFIT_KEYS = ['tailored', 'direct', 'flexible', 'supported']
const BENEFIT_ICONS = [Sparkles, MessagesSquare, UsersRound, ShieldCheck]

const image = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1400&q=80'

export default function WhyOnboard() {
  const { t } = useLocale()
  return (
    <section id="why-onboard" className="bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Reveal className="relative order-2 lg:order-1">
          <div className="overflow-hidden rounded-3xl border border-sand-200 shadow-xl">
            <img
              src={image}
              alt="A traveler planning a journey with maps and a passport"
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -end-4 hidden max-w-xs rounded-2xl border border-sand-200 bg-white p-5 shadow-2xl sm:block lg:-end-8">
            <p className="font-display text-3xl font-semibold text-brand-600">
              {t('why.cardTitle')}
            </p>
            <p className="mt-1 text-sm text-ink-600">{t('why.cardText')}</p>
          </div>
        </Reveal>

        <div className="order-1 lg:order-2">
          <Reveal>
            <Eyebrow>{t('why.eyebrow')}</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
              {t('why.heading')}
            </h2>
          </Reveal>
          <div className="mt-10 space-y-7">
            {BENEFIT_KEYS.map((key, i) => {
              const Icon = BENEFIT_ICONS[i]
              return (
                <Reveal key={key} className="flex gap-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand-100 text-brand-600">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-navy-900">{t(`why.${key}.title`)}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-600">
                      {t(`why.${key}.description`)}
                    </p>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}