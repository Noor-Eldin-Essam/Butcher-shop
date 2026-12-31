import { request } from './client.ts'

export type Settings = {
  acceptingOrders: boolean
  /** In piasters */
  deliveryFee: number | null
  deliveryAreaAr: string | null
  deliveryAreaEn: string | null
  contactPhone: string | null
  instapayAccount: string | null
  instapayName: string | null
  walletNumber: string | null
  walletName: string | null
}

export async function getSettings(): Promise<Settings> {
  const { settings } = (await request('/admin/settings')) as { settings: Settings }
  return settings
}

/** Replaces all of them. */
export async function saveSettings(settings: Settings): Promise<void> {
  await request('/admin/settings', { method: 'PUT', body: settings })
}
