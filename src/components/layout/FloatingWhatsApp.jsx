import { motion } from 'framer-motion'
import { WhatsAppIcon } from '../ui/BrandIcons.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import { COMPANY } from '../../data/company.js'

export default function FloatingWhatsApp() {
  const { t } = useLocale()
  return (
    <motion.a
      href={COMPANY.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('a11y.chatWhatsApp')}
      className="fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl shadow-[#25D366]/30 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1, duration: 0.4 }}
    >
      <WhatsAppIcon size={28} />
    </motion.a>
  )
}