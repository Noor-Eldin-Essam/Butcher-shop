import { request } from './client.ts'

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'
export type PaymentMethod = 'cash' | 'instapay' | 'wallet'
/** new: nobody confirmed them yet. active: being worked on. receipts: the customer says the money was sent. */
export type OrderGroup = 'new' | 'active' | 'receipts' | 'delivered' | 'cancelled'

export type OrderSummary = {
  id: number
  status: OrderStatus
  createdAt: string
  contactName: string
  paymentMethod: PaymentMethod
  paidAt: string | null
  /** When the customer sent a picture of the transfer */
  receiptAt: string | null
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

export type Address = {
  /** Null, like the building, only in orders from before the address had parts */
  area: string | null
  street: string
  building: string | null
  floor: string | null
  apartment: string | null
  landmark: string | null
}

export type Order = Omit<OrderSummary, 'itemCount'> & {
  contactPhone: string
  address: Address
  notes: string | null
  deliveryFee: number
  items: OrderItem[]
}

/** What waits for the admin. It is different after every new order and every new receipt. */
export type OrdersSummary = {
  pending: { count: number; latestId: number | null }
  receipts: { count: number; latestAt: string | null }
}

export async function getOrders(group: OrderGroup, page: number) {
  return (await request(`/admin/orders?group=${group}&page=${page}`)) as { orders: OrderSummary[]; hasMore: boolean }
}

export async function getSummary(): Promise<OrdersSummary> {
  return (await request('/admin/orders/summary')) as OrdersSummary
}

/** The address changes with every new receipt, so the page never shows an old one. */
export const getReceiptUrl = ({ id, receiptAt }: { id: number; receiptAt: string }) =>
  `/api/admin/orders/${id}/receipt?at=${encodeURIComponent(receiptAt)}`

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
