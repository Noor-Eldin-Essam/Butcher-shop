import { request } from './client.ts'

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'
export type PaymentMethod = 'cash' | 'transfer'
/** new: nobody confirmed them yet. active: being worked on, until they are delivered. */
export type OrderGroup = 'new' | 'active' | 'delivered' | 'cancelled'

export type OrderSummary = {
  id: number
  status: OrderStatus
  createdAt: string
  contactName: string
  paymentMethod: PaymentMethod
  paidAt: string | null
  /** In piasters, like every amount here */
  total: number
  itemCount: number
}

export type OrderItem = {
  id: number
  productId: number
  name: string
  pricePerKg: number
  requestedGrams: number
  /** Null until it is weighed */
  actualGrams: number | null
  lineTotal: number
}

export type Order = Omit<OrderSummary, 'itemCount'> & {
  contactPhone: string
  address: string
  notes: string | null
  deliveryFee: number
  items: OrderItem[]
}

export type PendingSummary = { count: number; latestId: number | null }

export async function getOrders(group: OrderGroup, page: number) {
  return (await request(`/admin/orders?group=${group}&page=${page}`)) as { orders: OrderSummary[]; hasMore: boolean }
}

export async function getPendingSummary(): Promise<PendingSummary> {
  const { pending } = (await request('/admin/orders/summary')) as { pending: PendingSummary }
  return pending
}

export async function getOrder(id: number): Promise<Order> {
  const { order } = (await request(`/admin/orders/${id}`)) as { order: Order }
  return order
}

export async function moveOrder(id: number, from: string, to: string): Promise<void> {
  await request(`/admin/orders/${id}/status`, { method: 'POST', body: { from, to } })
}

export async function recordWeights(id: number, weights: { itemId: number; grams: number }[], isConfirmed: boolean) {
  await request(`/admin/orders/${id}/weights`, { method: 'PUT', body: { weights, isConfirmed } })
}

export async function markPaid(id: number): Promise<void> {
  await request(`/admin/orders/${id}/paid`, { method: 'POST' })
}

export async function cancelOrder(id: number): Promise<void> {
  await request(`/admin/orders/${id}/cancel`, { method: 'POST' })
}
