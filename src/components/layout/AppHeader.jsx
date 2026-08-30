import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import Logo from '../Logo.jsx'
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'

// Public header used on the new booking/admin pages. Keeps the Onboard Tours
// identity but is NOT the fixed transparent landing hero header.
//
// Hidden admin trigger: 7 clicks on the logo within 3 seconds opens /admin/login.
// This is only a convenient gateway — authorization is enforced server-side.
const ADMIN_CLICKS_NEEDED = 7
const ADMIN_CLICK_WINDOW_MS = 3000

export default function AppHeader() {
  const { t } = useLocale()
  const navigate = useNavigate()
  const clickCount = useRef(0)
  const clickTimer = useRef(null)

  const onLogoClick = (e) => {
    e.preventDefault()
    const now = Date.now()
    if (!clickTimer.current) {
      clickTimer.current = now
    }
    if (now - clickTimer.current > ADMIN_CLICK_WINDOW_MS) {
      clickCount.current = 0
      clickTimer.current = now
    }
    clickCount.current += 1
    if (clickCount.current >= ADMIN_CLICKS_NEEDED) {
      clickCount.current = 0
      clickTimer.current = null
      navigate('/admin/login')
    }
  }

  let backUrl = '/'
  let backLabel = t('nav.backHome')

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200 bg-cream-50/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <a href="/" onClick={onLogoClick} aria-label="Onboard Tours" className="shrink-0">
          <Logo className="[&_img]:h-11" />
        </a>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="mr-1 hidden items-center gap-4 text-sm font-medium md:flex" aria-label="Book">
            <Link to="/packages" className="text-ink-600 transition-colors hover:text-brand-600">
              {t('nav.packages')}
            </Link>
          </nav>
          <LanguageSwitcher dark />
          <Link
            to={backUrl}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand-300 px-4 py-2 text-sm font-semibold text-navy-800 transition-colors hover:bg-sand-100"
          >
            <ArrowLeft className="h-4 w-4 ltr:block rtl:hidden" aria-hidden="true" />
            <ArrowRight className="h-4 w-4 ltr:hidden rtl:block" aria-hidden="true" />
            {backLabel}
          </Link>
        </div>
      </div>
    </header>
  )
}