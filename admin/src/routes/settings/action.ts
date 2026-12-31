import type { ActionFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { saveSettings } from '../../api/settings.ts'
import { parseUnits } from '../../i18n/numbers.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'

const PIASTER_DECIMALS = 2

/** Null when the field is empty: the fee is not decided yet, which is not the same as free delivery. */
function readDeliveryFee(form: FormData): number | null {
  const typed = readText(form, 'deliveryFee').trim()
  if (typed === '') return null
  const fee = parseUnits(typed, PIASTER_DECIMALS)
  if (fee === null) throw new ApiError('invalid_delivery_fee')
  return fee
}

export async function saveSettingsAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await saveSettings({
      acceptingOrders: form.has('acceptingOrders'),
      deliveryFee: readDeliveryFee(form),
      deliveryAreaAr: readText(form, 'deliveryAreaAr'),
      deliveryAreaEn: readText(form, 'deliveryAreaEn'),
      contactPhone: readText(form, 'contactPhone'),
      instapayAccount: readText(form, 'instapayAccount'),
      instapayName: readText(form, 'instapayName'),
      walletNumber: readText(form, 'walletNumber'),
      walletName: readText(form, 'walletName'),
    })
    return { error: undefined }
  } catch (error) {
    // The server has one code for every price, but the limits of this one are different
    const isFee = error instanceof ApiError && error.code === 'invalid_price'
    return toActionError(isFee ? new ApiError('invalid_delivery_fee') : error)
  }
}
