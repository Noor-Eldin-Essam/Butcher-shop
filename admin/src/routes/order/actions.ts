import { redirect } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { cancelOrder, markPaid, moveOrder, recordWeights } from '../../api/orders.ts'
import { parseUnits } from '../../i18n/numbers.ts'
import { toActionError } from '../actionError.ts'
import { readText } from '../formData.ts'

const GRAM_DECIMALS = 3
/** The weight fields are called weight-7 for item 7. */
export const WEIGHT_FIELD = 'weight-'

// The two forms on the page itself get null when all is well. After a redirect they would keep showing the last error
export async function moveOrderAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  try {
    await moveOrder(Number(params.id), readText(form, 'from'), readText(form, 'to'))
    return null
  } catch (error) {
    return toActionError(error)
  }
}

function readWeights(form: FormData) {
  const fields = [...form.keys()].filter((name) => name.startsWith(WEIGHT_FIELD))
  return fields.map((name) => {
    const grams = parseUnits(readText(form, name), GRAM_DECIMALS)
    if (grams === null) throw new ApiError('invalid_weight')
    return { itemId: Number(name.slice(WEIGHT_FIELD.length)), grams }
  })
}

/** `unusual` are weights the server wants the admin to look at again. Sending the same ones again confirms them. */
export async function weightsAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData()
  let typed: string | undefined
  try {
    const weights = readWeights(form)
    typed = JSON.stringify(weights)
    await recordWeights(Number(params.id), weights, readText(form, 'unusual') === typed)
    return null
  } catch (error) {
    if (!(error instanceof ApiError)) throw error
    if (error.code === 'weight_needs_confirmation') return { error: error.code, unusual: typed }
    // The same code on the stock page is about waste
    return toActionError(error.code === 'insufficient_stock' ? new ApiError('insufficient_stock_for_weight') : error)
  }
}

/** For the dialogs that only ask whether to go on. */
const confirmAction = (run: (id: number) => Promise<void>) => async ({ params }: ActionFunctionArgs) => {
  try {
    await run(Number(params.id))
    return redirect(`/orders/${params.id}`)
  } catch (error) {
    return toActionError(error)
  }
}

export const paidAction = confirmAction(markPaid)
export const cancelAction = confirmAction(cancelOrder)
