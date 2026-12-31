import { changeOrder } from '../repositories/orderChanges.ts'
import type { CurrentOrder, OrderChange } from '../repositories/orderChanges.ts'
import type { OrderRow } from '../repositories/orders.ts'
import { BusinessError } from './errors.ts'
import { getLineTotal, getOrderTotal } from './pricing.ts'

// A slip of the finger, such as 12500 for 1250, is far from what was ordered
const EXPECTED_DIFFERENCE = 0.1
// Far above any order, and within the column's range
const MAX_ACTUAL_GRAMS = 100_000
const MAX_TOTAL = 2_000_000_000

export type OrderStatus = OrderRow['status']

/** The one way forward. Cancelling has its own rules below. */
const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'out_for_delivery',
  out_for_delivery: 'delivered',
}
const CANCELLABLE: OrderStatus[] = ['pending', 'confirmed', 'preparing']

export const isWeighed = (order: OrderRow) => order.items.every(({ actualGrams }) => actualGrams !== null)

async function change(id: number, userId: number, decide: (current: CurrentOrder) => OrderChange): Promise<OrderRow> {
  const order = await changeOrder(id, userId, decide)
  if (!order) throw new BusinessError('not_found')
  return order
}

/** `from` is what the admin's screen shows. If it is something else by now, the admin has to look again first. */
export function moveOrder(id: number, userId: number, move: { from: OrderStatus; to: OrderStatus }): Promise<OrderRow> {
  return change(id, userId, ({ order }) => {
    if (order.status !== move.from || NEXT_STATUS[move.from] !== move.to) throw new BusinessError('order_changed')
    // From here on the total is final
    if (move.to === 'out_for_delivery' && !isWeighed(order)) throw new BusinessError('weights_missing')
    const isPaidNow = move.to === 'delivered' && order.paymentMethod === 'cash'
    return { status: move.to, ...(isPaidNow && { paidAt: new Date() }) }
  })
}

export type ActualWeights = {
  weights: { itemId: number; grams: number }[]
  /** The admin has seen that a weight is far from what was ordered, and it is right */
  isConfirmed: boolean
}

/** Weighs every item of the order. The price follows the new weight, and the stock changes by the difference. */
export function recordActualWeights(id: number, userId: number, input: ActualWeights): Promise<OrderRow> {
  const { weights, isConfirmed } = input
  if (!weights.every(({ grams }) => Number.isInteger(grams) && grams > 0 && grams <= MAX_ACTUAL_GRAMS)) {
    throw new BusinessError('invalid_weight')
  }
  return change(id, userId, ({ order, stockGrams }) => {
    if (order.status !== 'preparing') throw new BusinessError('order_changed')
    if (order.paidAt) throw new BusinessError('order_paid')
    const gramsOf = new Map(weights.map(({ itemId, grams }) => [itemId, grams]))
    const items = order.items.map((item) => {
      const actualGrams = gramsOf.get(item.id)
      if (actualGrams === undefined) throw new BusinessError('weights_missing')
      return { ...item, actualGrams, takenGrams: item.actualGrams ?? item.requestedGrams }
    })

    const isFar = items.some(
      ({ actualGrams, requestedGrams }) => Math.abs(actualGrams - requestedGrams) > requestedGrams * EXPECTED_DIFFERENCE,
    )
    if (isFar && !isConfirmed) throw new BusinessError('weight_needs_confirmation')

    const stock = items
      .map(({ productId, actualGrams, takenGrams }) => ({
        productId,
        changeGrams: takenGrams - actualGrams,
        reason: 'sale' as const,
      }))
      .filter(({ changeGrams }) => changeGrams !== 0)
    const short = stock.filter(({ productId, changeGrams }) => (stockGrams.get(productId) ?? 0) + changeGrams < 0)
    if (short.length > 0) {
      throw new BusinessError('insufficient_stock', { productIds: short.map(({ productId }) => productId) })
    }

    const weighed = items.map(({ id: itemId, actualGrams, pricePerKg }) => ({
      id: itemId,
      actualGrams,
      lineTotal: getLineTotal(pricePerKg, actualGrams),
    }))
    const total = getOrderTotal(weighed.map(({ lineTotal }) => lineTotal), order.deliveryFee)
    if (total > MAX_TOTAL) throw new BusinessError('invalid_weight')
    return { items: weighed, total, stock }
  })
}

/** The shop is waiting for a transfer. Only after weighing, because until then nobody knows how much it should be. */
export function checkTransferDue(order: OrderRow): void {
  const isDue = order.paymentMethod !== 'cash' && order.status !== 'cancelled' && !order.paidAt
  if (!isDue) throw new BusinessError('order_changed')
  if (!isWeighed(order)) throw new BusinessError('weights_missing')
}

/** The transfer arrived. Only the shop's own account can tell, so a receipt never does this by itself. */
export function markPaid(id: number, userId: number): Promise<OrderRow> {
  return change(id, userId, ({ order }) => {
    checkTransferDue(order)
    return { paidAt: new Date() }
  })
}

/** Returns the file of the receipt that this one takes the place of, if there was one. */
export async function attachReceipt(id: number, userId: number, receiptFile: string): Promise<string | null> {
  let oldFile: string | null = null
  await change(id, userId, ({ order }) => {
    if (order.userId !== userId) throw new BusinessError('not_found')
    checkTransferDue(order)
    oldFile = order.receiptFile
    return { receiptFile, receiptAt: new Date() }
  })
  return oldFile
}

/** Everything the order took goes back into the stock. If some of it is spoiled, the admin records that as waste. */
const cancel = (order: OrderRow): OrderChange => ({
  status: 'cancelled',
  stock: order.items.map(({ productId, actualGrams, requestedGrams }) => ({
    productId,
    changeGrams: actualGrams ?? requestedGrams,
    reason: 'cancellation',
  })),
})

export function cancelOrder(id: number, userId: number): Promise<OrderRow> {
  return change(id, userId, ({ order }) => {
    if (!CANCELLABLE.includes(order.status)) throw new BusinessError('order_changed')
    return cancel(order)
  })
}

/** Customers cancel by themselves only until the shop confirms. After that the shop may have started, so they call. */
export function cancelOwnOrder(id: number, userId: number): Promise<OrderRow> {
  return change(id, userId, ({ order }) => {
    if (order.userId !== userId) throw new BusinessError('not_found')
    if (order.status !== 'pending') throw new BusinessError('order_changed')
    return cancel(order)
  })
}
