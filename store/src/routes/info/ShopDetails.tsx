import type { StoreSettings } from '../../api/settings.ts'
import { Notice } from '../../components/Notice.tsx'
import { PhoneLink } from '../../components/PhoneLink.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice } from '../../i18n/format.ts'

/** The shop's own number, areas and delivery price. What it has not set is left out. */
export function ShopDetails({ settings }: { settings: StoreSettings }) {
  const { language, texts } = useLanguage()
  const { contactPhone, deliveryFee } = settings
  const area = language === 'ar' ? settings.deliveryAreaAr : settings.deliveryAreaEn
  if (!contactPhone && !area && deliveryFee === null) return null

  return (
    <Notice>
      {contactPhone && (
        <p>
          {texts.callShop} <PhoneLink phone={contactPhone} />
        </p>
      )}
      {area && (
        <p>
          {texts.deliveryArea} {area}
        </p>
      )}
      {deliveryFee !== null && (
        <p>
          {texts.deliveryPrice} {formatPrice(deliveryFee, language)}
        </p>
      )}
    </Notice>
  )
}
