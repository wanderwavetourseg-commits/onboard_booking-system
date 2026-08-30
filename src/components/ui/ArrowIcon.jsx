import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useLocale } from '../../i18n/LocaleContext.jsx'

// Points "forward" in the current reading direction (right-arrow in LTR,
// left-arrow in RTL).
export default function ArrowIcon({ className = 'h-4 w-4' }) {
  const { isArabic } = useLocale()
  return isArabic ? (
    <ArrowLeft className={className} aria-hidden="true" />
  ) : (
    <ArrowRight className={className} aria-hidden="true" />
  )
}