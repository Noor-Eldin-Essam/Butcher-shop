import type { Order } from '../../api/orders.ts'

/** Every item is weighed, so the total is final. */
export const isWeighed = ({ items }: Pick<Order, 'items'>) => items.every(({ actualGrams }) => actualGrams !== null)

type Transfer = Pick<Order, 'status' | 'paymentMethod' | 'paidAt' | 'items'>

/** later: the amount is not known yet. now: the shop is waiting for it. Null when there is nothing to transfer. */
export function getTransferStage(order: Transfer): 'later' | 'now' | 'paid' | 'refund' | null {
  if (order.paymentMethod !== 'transfer') return null
  if (order.status === 'cancelled') return order.paidAt ? 'refund' : null
  if (order.paidAt) return 'paid'
  return isWeighed(order) ? 'now' : 'later'
}
