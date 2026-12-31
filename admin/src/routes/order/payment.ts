import type { OrderSummary } from '../../api/orders.ts'

type Payment = Pick<OrderSummary, 'status' | 'paymentMethod' | 'paidAt'>

export const isWaitingForTransfer = ({ status, paymentMethod, paidAt }: Payment) =>
  paymentMethod === 'transfer' && !paidAt && status !== 'cancelled'

/** Cancelled after the money came in. The system cannot send it back, so somebody has to. */
export const needsRefund = ({ status, paidAt }: Payment) => status === 'cancelled' && paidAt !== null
