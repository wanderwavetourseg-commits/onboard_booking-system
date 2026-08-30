import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Logo from '../Logo.jsx'
import PlanYourTripButton from '../ui/PlanYourTripButton.jsx'
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import { NAV_LINKS } from '../../data/company.js'

// Hidden admin trigger: 7 clicks on the logo within 3 seconds opens /admin/login.
// Only a convenient gateway — authorization is enforced server-side.
const ADMIN_CLICKS_NEEDED = 7
const ADMIN_CLICK_WINDOW_MS = 3000

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const reduce = useReducedMotion()
  const { t } = useLocale()
  const navigate = useNavigate()
  const clickCount = useRef(0)
  const clickTimer = useRef(null)

  const onLogoClick = (e) => {
    // Only trigger on the expanded (desktop) header logo, not nav links.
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  const dark = scrolled

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-cream-50/95 backdrop-blur-md shadow-[0_1px_0_rgba(0,0,0,0.06)]'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <a href="/" onClick={onLogoClick} aria-label="Onboard Tours" className="shrink-0">
            <Logo variant={dark ? 'dark' : 'light'} />
          </a>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  dark ? 'text-ink-600 hover:text-navy-900' : 'text-cream-50/90 hover:text-white'
                }`}
              >
                {t(`nav.${link.key}`)}
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <LanguageSwitcher dark={dark} />
            <PlanYourTripButton variant={dark ? 'primary' : 'light'} />
          </div>

          <div className="flex items-center gap-3 lg:hidden">
            <LanguageSwitcher dark={dark} />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('a11y.openMenu')}
              aria-expanded={menuOpen}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                dark ? 'text-navy-900 hover:bg-sand-100' : 'text-cream-50 hover:bg-white/10'
              }`}
            >
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, x: isRTL() ? '-100%' : '100%' }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col bg-navy-900 text-cream-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t('a11y.mobileMenu')}
          >
            <div className="flex items-center justify-between px-4 py-3.5">
              <a href="/" onClick={onLogoClick} aria-label="Onboard Tours" className="shrink-0">
                <Logo variant="light" />
              </a>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={t('a11y.closeMenu')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-cream-50 hover:bg-white/10"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <nav
              className="flex flex-1 flex-col justify-center gap-1 px-8"
              aria-label="Mobile"
            >
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  initial={reduce ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 + i * 0.05 }}
                  className="border-b border-white/10 py-4 font-display text-2xl font-semibold text-cream-50 hover:text-sand-300"
                >
                  {t(`nav.${link.key}`)}
                </motion.a>
              ))}
            </nav>
            <div className="px-8 pb-10">
              <PlanYourTripButton variant="light" className="w-full" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

// Direction helper matched against the live <html dir> attribute.
function isRTL() {
  return typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
}