import { request } from './client.ts'

export type PaymentMethod = 'cash' | 'transfer'
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'

export type OrderItem = {
  id: number
  categoryNameAr: string
  categoryNameEn: string
  variantNameAr: string
  variantNameEn: string
  /** In piasters, like every amount here */
  pricePerKg: number
  requestedGrams: number
  lineTotal: number
}

export type Order = {
  id: number
  status: OrderStatus
  createdAt: string
  contactName: string
  contactPhone: string
  address: string
  notes: string | null
  paymentMethod: PaymentMethod
  deliveryFee: number
  total: number
  items: OrderItem[]
}

export type NewOrder = {
  requestId: string
  items: { productId: number; grams: number }[]
  /** What the customer saw. The server refuses the order if its own total is different */
  expectedTotal: number
  contactName: string
  contactPhone: string
  address: string
  notes: string | null
  paymentMethod: string
}

export async function placeOrder(newOrder: NewOrder): Promise<Order> {
  const { order } = (await request('/store/orders', { method: 'POST', body: newOrder })) as { order: Order }
  return order
}

export async function getOrder(id: string, signal: AbortSignal): Promise<Order> {
  const { order } = (await request(`/store/orders/${encodeURIComponent(id)}`, { signal })) as { order: Order }
  return order
}
