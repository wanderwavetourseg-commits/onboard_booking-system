import { useInquiry } from '../../context/InquiryContext.jsx'
import { useLocale } from '../../i18n/LocaleContext.jsx'
import Button from './Button.jsx'

// Primary conversion button — opens the trip inquiry modal.
export default function PlanYourTripButton({ variant = 'primary', className = '', withArrow = true }) {
  const { openInquiry } = useInquiry()
  const { t } = useLocale()
  return (
    <Button
      as="button"
      type="button"
      variant={variant}
      className={className}
      onClick={() => openInquiry()}
      withArrow={withArrow}
    >
      {t('common.planYourTrip')}
    </Button>
  )
}