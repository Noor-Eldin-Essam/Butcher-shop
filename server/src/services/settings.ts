import { findSettings, updateSettings } from '../repositories/settings.ts'
import type { Settings } from '../repositories/settings.ts'
import { BusinessError } from './errors.ts'
import { normalizeShopPhone } from './phone.ts'

// 1,000 EGP. Stops a slip of the finger, and keeps order totals within the column's range
const MAX_DELIVERY_FEE = 100_000

/** Transfer is offered only when there is somewhere to send the money. */
export const canPayByTransfer = (settings: Settings) => settings.transferAccount !== null

export const getShopSettings = (): Promise<Settings> => findSettings()

/** Replaces all the settings. Orders can only be open when customers know the delivery fee and whom to call. */
export async function changeShopSettings(input: Settings): Promise<Settings> {
  const { deliveryFee } = input
  if (deliveryFee !== null && (!Number.isInteger(deliveryFee) || deliveryFee < 0 || deliveryFee > MAX_DELIVERY_FEE)) {
    throw new BusinessError('invalid_price')
  }
  const contactPhone = input.contactPhone === null ? null : normalizeShopPhone(input.contactPhone)
  if (input.contactPhone !== null && contactPhone === null) throw new BusinessError('invalid_phone')
  if (input.acceptingOrders && (deliveryFee === null || contactPhone === null)) {
    throw new BusinessError('settings_incomplete')
  }
  return updateSettings({ ...input, contactPhone })
}

/** Where to send the money. Null when the shop has stopped taking transfers. */
export async function getTransferDetails() {
  const { transferAccount, transferName } = await findSettings()
  return transferAccount === null ? null : { account: transferAccount, name: transferName }
}

/** What customers need before they order. The transfer account is shown only on an order that is paid that way. */
export async function getStoreSettings() {
  const settings = await findSettings()
  const { acceptingOrders, deliveryFee, deliveryAreaAr, deliveryAreaEn, contactPhone } = settings
  return {
    acceptingOrders,
    deliveryFee,
    deliveryAreaAr,
    deliveryAreaEn,
    contactPhone,
    canPayByTransfer: canPayByTransfer(settings),
  }
}
