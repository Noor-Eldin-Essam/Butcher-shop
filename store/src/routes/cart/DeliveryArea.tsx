import type { StoreSettings } from '../../api/settings.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'

/** Where the shop delivers, before the customer goes on to write an address. In the other language if only that exists. */
export function DeliveryArea({ settings: { deliveryAreaAr, deliveryAreaEn } }: { settings: StoreSettings }) {
  const { language, texts } = useLanguage()
  const area = language === 'ar' ? (deliveryAreaAr ?? deliveryAreaEn) : (deliveryAreaEn ?? deliveryAreaAr)

  if (!area) return null
  return (
    <p>
      {texts.deliveryArea} <bdi>{area}</bdi>
    </p>
  )
}
