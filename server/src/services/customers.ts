import { MissingRowError } from '../repositories/errors.ts'
import { findCustomers, replaceCustomerPassword, setCustomerBlocked } from '../repositories/users.ts'
import { BusinessError } from './errors.ts'
import { generatePassword, hashPassword } from './passwords.ts'
import { normalizePhone, toEnglishDigits } from './phone.ts'

const SHOWN_CUSTOMERS = 50

/** Part of a phone number as it is stored, or null when the text is not a number. */
function toPhonePart(text: string): string | null {
  const digits = toEnglishDigits(text).replace(/[\s-]/g, '')
  return normalizePhone(text) ?? (/^\d+$/.test(digits) ? digits : null)
}

/** The newest customers, or those whose name, email or phone has the text in it. */
export async function searchCustomers(search: string) {
  const text = search.trim()
  // One more than is shown, to know whether there are others
  const found = await findCustomers({ text, phone: toPhonePart(text), limit: SHOWN_CUSTOMERS + 1 })
  return {
    customers: found
      .slice(0, SHOWN_CUSTOMERS)
      .map(({ id, name, email, phone, createdAt, blockedAt }) => ({ id, name, email, phone, createdAt, blockedAt })),
    hasMore: found.length > SHOWN_CUSTOMERS,
  }
}

const toBusinessError = (error: unknown) => (error instanceof MissingRowError ? new BusinessError('not_found') : error)

/** Returns the new password. It is stored only as a hash, so this is the one time that anybody can see it. */
export async function resetCustomerPassword(id: number): Promise<string> {
  const password = generatePassword()
  try {
    await replaceCustomerPassword(id, await hashPassword(password))
  } catch (error) {
    throw toBusinessError(error)
  }
  return password
}

/** A blocked customer cannot log in, order or get a new password. The orders they have stay, for the shop to decide. */
export async function blockCustomer(id: number, isBlocked: boolean): Promise<void> {
  try {
    await setCustomerBlocked(id, isBlocked)
  } catch (error) {
    throw toBusinessError(error)
  }
}
