import { findProduct } from '../repositories/products.ts'
import { changeStock, findLatestMovements, setStock } from '../repositories/stock.ts'
import { BusinessError } from './errors.ts'

/** The smallest weight a customer can order. A product with less than this is sold out. */
export const MIN_ORDER_GRAMS = 250
const LOW_STOCK_GRAMS = 2000
// One ton in one entry can only be a mistake
const MAX_ENTRY_GRAMS = 1_000_000
const SHOWN_MOVEMENTS = 20

/** What the admin can record by hand. The other reasons come from orders. */
export const MANUAL_REASONS = ['purchase', 'waste', 'adjustment'] as const
export type ManualReason = (typeof MANUAL_REASONS)[number]

export function getStockLevel(stockGrams: number): 'out' | 'low' | 'ok' {
  if (stockGrams < MIN_ORDER_GRAMS) return 'out'
  return stockGrams < LOW_STOCK_GRAMS ? 'low' : 'ok'
}

async function checkProductExists(id: number) {
  if (!(await findProduct(id))) throw new BusinessError('not_found')
}

/** `grams` is what came in, what was wasted, or for an adjustment, what is really there after counting. */
export async function recordStock(input: {
  productId: number
  userId: number
  reason: ManualReason
  grams: number
  note: string | null
}): Promise<void> {
  const { grams, ...entry } = input
  const min = entry.reason === 'adjustment' ? 0 : 1
  if (!Number.isInteger(grams) || grams < min || grams > MAX_ENTRY_GRAMS) throw new BusinessError('invalid_weight')
  await checkProductExists(entry.productId)

  if (entry.reason === 'adjustment') {
    await setStock({ ...entry, countedGrams: grams })
    return
  }
  const changeGrams = entry.reason === 'waste' ? -grams : grams
  if (!(await changeStock({ ...entry, changeGrams }))) throw new BusinessError('insufficient_stock')
}

export async function getStockHistory(productId: number) {
  await checkProductExists(productId)
  const movements = await findLatestMovements(productId, SHOWN_MOVEMENTS)
  return movements.map(({ id, changeGrams, reason, note, createdAt, orderId, user }) => ({
    id,
    changeGrams,
    reason,
    note,
    createdAt,
    orderId,
    userName: user?.name ?? null,
  }))
}
