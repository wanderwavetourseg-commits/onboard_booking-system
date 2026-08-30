import { MessageSquareQuote } from 'lucide-react'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import { TESTIMONIALS } from '../../data/company.js'

function PlaceholderState() {
  const { t } = useLocale()
  // Clearly-marked state shown until verified reviews are provided.
  return (
    <Reveal className="mx-auto max-w-2xl rounded-3xl border border-dashed border-sand-400 bg-sand-50 p-10 text-center">
      <MessageSquareQuote className="mx-auto h-10 w-10 text-brand-500" aria-hidden="true" />
      <p className="mt-4 font-display text-2xl font-semibold text-navy-900">
        {t('reviews.placeholder')}
      </p>
      <p className="mt-2 text-sm text-ink-600">{t('reviews.placeholderNote')}</p>
    </Reveal>
  )
}

function RealTestimonial({ item }) {
  const { t } = useLocale()
  return (
    <Reveal className="flex h-full flex-col rounded-3xl border border-sand-200 bg-white p-7 shadow-sm">
      <div className="flex items-center gap-3">
        {item.photo ? (
          <img
            src={item.photo}
            alt={`${item.name} photo`}
            loading="lazy"
            className="h-12 w-12 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-sand-100 font-display text-lg font-semibold text-brand-600">
            {(item.name || '?').charAt(0)}
          </div>
        )}
        <div>
          <p className="font-semibold text-navy-900">{item.name}</p>
          <p className="text-xs text-ink-500">
            {item.tripType} · {item.destination}
          </p>
        </div>
        {item.verified && (
          <span className="ms-auto rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
            {t('reviews.verified')}
          </span>
        )}
      </div>
      <p className="mt-4 flex-1 text-sm leading-relaxed text-ink-600">“{item.review}”</p>
    </Reveal>
  )
}

export default function Testimonials() {
  const { t } = useLocale()
  return (
    <section id="reviews" className="bg-cream-100 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>{t('reviews.eyebrow')}</Eyebrow>
          <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
            {t('reviews.heading')}
          </h2>
        </Reveal>

        <div className="mt-14">
          {TESTIMONIALS.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <RealTestimonial key={item.id} item={item} />
              ))}
            </div>
          ) : (
            <PlaceholderState />
          )}
        </div>
      </div>
    </section>
  )
}