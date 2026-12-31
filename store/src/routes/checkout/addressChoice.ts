import type { NewOrder } from '../../api/orders.ts'
import { readText } from '../formData.ts'

/** The value of the choice that opens the empty fields. */
export const NEW_ADDRESS = 'new'

const PARTS = ['area', 'street', 'building', 'floor', 'apartment', 'landmark'] as const

/** The saved address that was chosen, which is written in the form itself, or the one that was typed. */
export function readAddress(form: FormData): NewOrder['address'] {
  const chosen = readText(form, 'savedAddress')
  if (chosen !== '' && chosen !== NEW_ADDRESS) return JSON.parse(chosen) as NewOrder['address']
  return Object.fromEntries(PARTS.map((part) => [part, readText(form, part)])) as NewOrder['address']
}
