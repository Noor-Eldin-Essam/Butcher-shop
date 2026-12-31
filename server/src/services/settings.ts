import { findSettings, updateSettings } from '../repositories/settings.ts'
import type { Settings } from '../repositories/settings.ts'
import { BusinessError } from './errors.ts'
import { canResetPassword } from './passwordResets.ts'
import { normalizePhone, normalizeShopPhone } from './phone.ts'

// 1,000 EGP. Stops a slip of the finger, and keeps order totals within the column's range
const MAX_DELIVERY_FEE = 100_000

export const PAYMENT_METHODS = ['cash', 'instapay', 'wallet'] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

/** Where to send the money when it is paid this way. Null for cash, and when the shop has no such account. */
function getTransferAccount(settings: Settings, method: PaymentMethod) {
  if (method === 'instapay' && settings.instapayAccount) {
    return { account: settings.instapayAccount, name: settings.instapayName }
  }
  if (method === 'wallet' && settings.walletNumber) return { account: settings.walletNumber, name: settings.walletName }
  return null
}

/** Cash always, and a transfer only when there is somewhere to send the money. */
export const isPaymentAvailable = (settings: Settings, method: PaymentMethod) =>
  method === 'cash' || getTransferAccount(settings, method) !== null

export const getShopSettings = (): Promise<Settings> => findSettings()

/** Replaces all the settings. Orders can only be open when customers know the delivery fee and whom to call. */
export async function changeShopSettings(input: Settings): Promise<Settings> {
  const { deliveryFee } = input
  if (deliveryFee !== null && (!Number.isInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > MAX_DELIVERY_FEE)) {
    throw new BusinessError('invalid_price')
  }
  const contactPhone = input.contactPhone === null ? null : normalizeShopPhone(input.contactPhone)
  if (input.contactPhone !== null && contactPhone === null) throw new BusinessError('invalid_phone')
  // Customers send money to it, so it has to be a number that can have a wallet
  const walletNumber = input.walletNumber === null ? null : normalizePhone(input.walletNumber)
  if (input.walletNumber !== null && walletNumber === null) throw new BusinessError('invalid_wallet_number')
  if (input.acceptingOrders && (deliveryFee === null || contactPhone === null)) {
    throw new BusinessError('settings_incomplete')
  }
  return updateSettings({ ...input, contactPhone, walletNumber })
}

/** Null when the shop has stopped taking this kind of transfer. */
export const getTransferDetails = async (method: PaymentMethod) => getTransferAccount(await findSettings(), method)

/** What customers need before they order. The accounts are shown only on an order that is paid that way. */
export async function getStoreSettings() {
  const settings = await findSettings()
  const { acceptingOrders, deliveryFee, deliveryAreaAr, deliveryAreaEn, contactPhone } = settings
  return {
    acceptingOrders,
    deliveryFee,
    deliveryAreaAr,
    deliveryAreaEn,
    contactPhone,
    canResetPassword,
    paymentMethods: PAYMENT_METHODS.filter((method) => isPaymentAvailable(settings, method)),
  }
}
