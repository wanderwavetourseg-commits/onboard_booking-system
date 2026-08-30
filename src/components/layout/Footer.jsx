import { Mail, MapPin, Phone } from 'lucide-react'
import Logo from '../Logo.jsx'
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx'
import { WhatsAppIcon, InstagramIcon } from '../ui/BrandIcons.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import { COMPANY, NAV_LINKS } from '../../data/company.js'
import { SERVICES } from '../../data/services.js'

export default function Footer() {
  const { t } = useLocale()

  return (
    <footer className="bg-navy-900 text-cream-50" id="contact">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream-50/70">
              {t('footer.description')}
            </p>
            <div className="mt-5 flex gap-3">
              <a
                href={COMPANY.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream-50 hover:bg-[#25D366]"
                aria-label={t('a11y.chatWhatsApp')}
              >
                <WhatsAppIcon size={20} />
              </a>
              <a
                href={COMPANY.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-cream-50 hover:bg-sand-500"
                aria-label={t('a11y.instagram')}
              >
                <InstagramIcon size={20} />
              </a>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-sand-300">
              {t('footer.navTitle')}
            </h3>
            <ul className="space-y-2.5">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-sm text-cream-50/70 transition-colors hover:text-cream-50"
                  >
                    {t(`nav.${link.key}`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-sand-300">
              {t('footer.servicesTitle')}
            </h3>
            <ul className="space-y-2.5">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <a
                    href="#services"
                    className="text-sm text-cream-50/70 transition-colors hover:text-cream-50"
                  >
                    {t(`services.${s.id}.title`)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-sand-300">
              {t('footer.contactTitle')}
            </h3>
            <ul className="space-y-3 text-sm text-cream-50/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand-400" aria-hidden="true" />
                {COMPANY.address}
              </li>
              <li>
                <a
                  href={COMPANY.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 hover:text-cream-50"
                >
                  <Phone className="h-4 w-4 shrink-0 text-sand-400" aria-hidden="true" />
                  {COMPANY.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${COMPANY.email}`}
                  className="flex items-center gap-2.5 hover:text-cream-50"
                >
                  <Mail className="h-4 w-4 shrink-0 text-sand-400" aria-hidden="true" />
                  {COMPANY.email}
                </a>
              </li>
            </ul>
            <div className="mt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-sand-300">
                {t('footer.languageTitle')}
              </h3>
              <LanguageSwitcher variant="footer" />
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-cream-50/60 sm:flex-row">
          <p>{t('footer.rights').replace('{year}', String(new Date().getFullYear()))}</p>
          <div className="flex items-center gap-6">
            <a href="#home" className="hover:text-cream-50">
              {t('footer.privacyPolicy')}
            </a>
            <a href="#home" className="hover:text-cream-50">
              {t('footer.termsConditions')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}