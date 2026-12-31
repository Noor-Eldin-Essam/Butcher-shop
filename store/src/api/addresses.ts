import { request } from './client.ts'
import type { Address } from './orders.ts'

export type SavedAddress = Address & { id: number }

/** Where the customer has ordered to before, the last one first. The server saves them with each order. */
export async function getSavedAddresses(signal: AbortSignal): Promise<SavedAddress[]> {
  const { addresses } = (await request('/store/addresses', { signal })) as { addresses: SavedAddress[] }
  return addresses
}
