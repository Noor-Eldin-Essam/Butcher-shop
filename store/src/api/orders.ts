import { request } from './client.ts'

export type PaymentMethod = 'cash' | 'instapay' | 'wallet'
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
  /** Null until the shop weighs it. From then on it decides the price */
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

export type Order = {
  id: number
  status: OrderStatus
  createdAt: string
  contactName: string
  contactPhone: string
  address: Address
  notes: string | null
  paymentMethod: PaymentMethod
  /** When the money arrived */
  paidAt: string | null
  /** When the customer sent a picture of the transfer */
  receiptAt: string | null
  deliveryFee: number
  total: number
  items: OrderItem[]
}

/** `transfer` is where to send the money. It is there only while the shop is waiting for it. */
export type OrderDetails = Order & { transfer: { account: string; name: string | null } | null }

export type NewOrder = {
  requestId: string
  items: { productId: number; grams: number }[]
  /** What the customer saw. The server refuses the order if its own total is different */
  expectedTotal: number
  contactName: string
  contactPhone: string
  address: Address | { [Part in keyof Address]: string }
  notes: string | null
  paymentMethod: string
}

/** Not new: an attempt before this one had made the order, and only its answer was lost. The order has those details. */
export async function placeOrder(newOrder: NewOrder): Promise<{ order: Order; isNew: boolean }> {
  return (await request('/store/orders', { method: 'POST', body: newOrder })) as { order: Order; isNew: boolean }
}

export async function getOrder(id: string, signal: AbortSignal): Promise<OrderDetails> {
  const { order } = (await request(`/store/orders/${encodeURIComponent(id)}`, { signal })) as { order: OrderDetails }
  return order
}

/** One page of the customer's orders, newest first. */
export async function getOrders(page: number, signal: AbortSignal) {
  return (await request(`/store/orders?page=${page}`, { signal })) as { orders: Order[]; hasMore: boolean }
}

export async function cancelOrder(id: string): Promise<void> {
  await request(`/store/orders/${encodeURIComponent(id)}/cancel`, { method: 'POST' })
}

/** Takes the place of the receipt before it. */
export async function sendReceipt(id: string, file: File): Promise<void> {
  await request(`/store/orders/${encodeURIComponent(id)}/receipt`, { method: 'PUT', file })
}

/** The address changes with every new receipt, so the page never shows an old one. */
export const getReceiptUrl = ({ id, receiptAt }: { id: number; receiptAt: string }) =>
  `/api/store/orders/${id}/receipt?at=${encodeURIComponent(receiptAt)}`
