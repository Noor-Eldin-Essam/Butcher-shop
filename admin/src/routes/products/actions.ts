import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { addProduct, changeProduct, recordStock } from '../../api/products.ts'
import type { StockEntry } from '../../api/products.ts'
import { parseUnits } from '../../i18n/numbers.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'

const PIASTER_DECIMALS = 2
const GRAM_DECIMALS = 3
const REASONS: StockEntry['reason'][] = ['purchase', 'waste', 'adjustment']

/** Runs one change, then goes to `next` with the same filters. A refusal comes back to the form. */
async function save(request: Request, change: () => Promise<string>) {
  try {
    return redirect((await change()) + new URL(request.url).search)
  } catch (error) {
    return toActionError(error)
  }
}

function readDetails(form: FormData) {
  const pricePerKg = parseUnits(readText(form, 'price'), PIASTER_DECIMALS)
  if (pricePerKg === null) throw new ApiError('invalid_price')
  return {
    pricePerKg,
    descriptionAr: readText(form, 'descriptionAr'),
    descriptionEn: readText(form, 'descriptionEn'),
  }
}

export async function addProductAction({ request }: ActionFunctionArgs) {
  const form = await request.formData()
  return save(request, async () => {
    const product = await addProduct({
      ...readDetails(form),
      categoryId: Number(readText(form, 'categoryId')),
      variantId: Number(readText(form, 'variantId')),
    })
    // A new product has no stock yet, so that is the next thing to record
    return `/products/${product.id}/stock`
  })
}

export async function editProductAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  return save(request, async () => {
    await changeProduct(Number(params.id), { ...readDetails(form), isActive: form.has('isActive') })
    return '/products'
  })
}

export async function stockAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  return save(request, async () => {
    const reason = REASONS.find((known) => known === readText(form, 'reason'))
    const grams = parseUnits(readText(form, 'kilos'), GRAM_DECIMALS)
    if (!reason) throw new ApiError('unexpected')
    if (grams === null) throw new ApiError('invalid_weight')
    try {
      await recordStock(Number(params.id), { reason, grams, note: readText(form, 'note') })
    } catch (error) {
      // The answer may be lost after the entry was saved, and recording it again would count the weight twice
      if (error instanceof ApiError && error.code === 'unavailable') throw new ApiError('stock_unconfirmed')
      throw error
    }
    return '/products'
  })
}
