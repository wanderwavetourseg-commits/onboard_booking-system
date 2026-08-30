import { Globe } from 'lucide-react'
import { useLocale } from '../../i18n/LocaleContext.jsx'

// Functional EN / AR switcher.
// - variant 'header': compact pill, `dark` controls text colour for the
//   transparent (over hero) vs solid (scrolled) header states.
// - variant 'footer': shows the full language label on the footer.
export default function LanguageSwitcher({ variant = 'header', dark = false }) {
  const { locale, changeLocale, t, isArabic } = useLocale()

  const next = locale === 'en' ? 'ar' : 'en'
  const label = locale === 'en' ? 'EN' : 'عربي'
  const switchLabel = t('a11y.switchLanguage').replace(
    '{lang}',
    t(`language.${next}`)
  )

  if (variant === 'footer') {
    return (
      <button
        type="button"
        onClick={() => changeLocale(next)}
        aria-label={switchLabel}
        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-cream-50 transition-colors hover:bg-white/20"
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span dir="auto">{t(`language.${locale}`)}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={() => changeLocale(next)}
      aria-label={switchLabel}
      className={`inline-flex items-center gap-1.5 text-sm font-semibold transition-colors ${
        dark
          ? 'text-navy-800 hover:text-brand-600'
          : 'text-cream-50 hover:text-sand-300'
      }`}
    >
      <Globe className="h-4 w-4" aria-hidden="true" />
      <span
        dir="auto"
        className={`rounded-full px-2.5 py-0.5 leading-tight ${
          isArabic
            ? dark
              ? 'bg-brand-500 text-white'
              : 'bg-white/15 text-cream-50 backdrop-blur-sm'
            : ''
        }`}
      >
        {label}
      </span>
      <span className="opacity-60">{isArabic ? 'EN' : 'AR'}</span>
    </button>
  )
}