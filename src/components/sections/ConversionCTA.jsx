import { MessageCircle } from 'lucide-react'
import { Reveal } from '../ui/animations.jsx'
import Button from '../ui/Button.jsx'
import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import { COMPANY } from '../../data/company.js'

const bg =
  'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=2000&q=80'

export default function ConversionCTA() {
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  return (
    <section className="relative isolate overflow-hidden py-24 sm:py-32">
      <img
        src={bg}
        alt="A traveler looking out over a dramatic landscape"
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-navy-900/70" />

      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <h2 className="font-display text-4xl font-semibold leading-tight text-cream-50 sm:text-6xl">
            {t('cta.headline')}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-cream-50/85 sm:text-xl">
            {t('cta.description')}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button as="button" type="button" variant="light" withArrow onClick={() => openInquiry()}>
              {t('cta.startPlanning')}
            </Button>
            <Button
              as="a"
              href={COMPANY.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="whatsapp"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              {t('cta.chatWhatsApp')}
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}