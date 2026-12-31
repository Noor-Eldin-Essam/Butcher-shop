import type { OrderSummary } from '../../api/orders.ts'

type Payment = Pick<OrderSummary, 'status' | 'paymentMethod' | 'paidAt' | 'receiptAt'>

export const isWaitingForTransfer = ({ status, paymentMethod, paidAt }: Payment) =>
  paymentMethod !== 'cash' && !paidAt && status !== 'cancelled'

/** The customer says the money was sent. Only the shop's own account can tell if it arrived. */
export const hasNewReceipt = (order: Payment) => isWaitingForTransfer(order) && order.receiptAt !== null

/** Cancelled after the money came in. The system cannot send it back, so somebody has to. */
export const needsRefund = ({ status, paidAt }: Payment) => status === 'cancelled' && paidAt !== null
