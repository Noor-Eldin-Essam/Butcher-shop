import type { OrderStatus } from '../api/orders.ts'
import { statusNames } from '../i18n/orders.ts'
import { StatusBadge } from './StatusBadge.tsx'

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const tone = status === 'pending' ? 'warning' : status === 'cancelled' ? 'danger' : 'neutral'
  return <StatusBadge tone={tone}>{statusNames[status]}</StatusBadge>
}
