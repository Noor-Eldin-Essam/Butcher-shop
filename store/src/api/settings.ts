import { request } from './client.ts'

export type StoreSettings = {
  acceptingOrders: boolean
  /** In piasters. Null until the shop sets it, and orders are closed until then */
  deliveryFee: number | null
  deliveryAreaAr: string | null
  deliveryAreaEn: string | null
  contactPhone: string | null
  canPayByTransfer: boolean
}

export async function getSettings(signal: AbortSignal): Promise<StoreSettings> {
  const { settings } = (await request('/store/settings', { signal })) as { settings: StoreSettings }
  return settings
}
