import { request } from './client.ts'
import type { PaymentMethod } from './orders.ts'

export type StoreSettings = {
  acceptingOrders: boolean
  /** In piasters. Null until the shop sets it, and orders are closed until then */
  deliveryFee: number | null
  deliveryAreaAr: string | null
  deliveryAreaEn: string | null
  contactPhone: string | null
  /** By a link in an email. Without a mail service the shop does it by phone */
  canResetPassword: boolean
  /** Cash, and the transfers that the shop has an account for */
  paymentMethods: PaymentMethod[]
}

export async function getSettings(signal: AbortSignal): Promise<StoreSettings> {
  const { settings } = (await request('/store/settings', { signal })) as { settings: StoreSettings }
  return settings
}
