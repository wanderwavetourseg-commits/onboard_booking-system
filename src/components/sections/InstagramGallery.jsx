import { motion, useReducedMotion } from 'framer-motion'
import { InstagramIcon } from '../ui/BrandIcons.jsx'
import { Eyebrow } from '../ui/Eyebrow.jsx'
import { Reveal } from '../ui/animations.jsx'
import { GALLERY } from '../../data/gallery.js'
import { COMPANY } from '../../data/company.js'
import { useLocale } from '../../i18n/LocaleContext.jsx'

export default function InstagramGallery() {
  const reduce = useReducedMotion()
  const { t } = useLocale()
  return (
    <section id="gallery" className="bg-cream-50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
          <div>
            <Eyebrow>{t('gallery.eyebrow')}</Eyebrow>
            <h2 className="mt-4 font-display text-4xl font-semibold text-navy-900 sm:text-5xl">
              {t('gallery.heading')}
            </h2>
          </div>
          <a
            href={COMPANY.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-sand-300 px-6 py-3 text-sm font-semibold text-navy-800 transition-colors hover:bg-sand-100"
          >
            <InstagramIcon size={16} className="h-4 w-4" />
            {t('gallery.follow')}
          </a>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {GALLERY.map((item, i) => (
            <motion.a
              key={item.id}
              href={COMPANY.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('a11y.instagram')}
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className={`group relative overflow-hidden rounded-2xl ${
                item.span === 'tall' ? 'row-span-2 aspect-[4/5]' : item.span === 'wide' ? 'col-span-2 aspect-[16/9]' : 'aspect-square'
              }`}
            >
              <img
                src={item.image}
                alt={t(`gallery.alts.${i}`)}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-navy-900/0 opacity-0 transition-all duration-300 group-hover:bg-navy-900/40 group-hover:opacity-100">
                <InstagramIcon size={32} className="h-8 w-8 text-cream-50" />
              </div>
            </motion.a>
          ))}
        </div>

        <Reveal className="mt-8 text-center text-xs text-ink-500">{t('gallery.note')}</Reveal>
      </div>
    </section>
  )
}