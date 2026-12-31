import { findOrder, findOrders, findOrdersWithNewReceipt, findPendingSummary, findReceiptSummary } from '../repositories/orders.ts'
import type { OrderRow } from '../repositories/orders.ts'
import { getAddress } from './address.ts'
import { BusinessError } from './errors.ts'
import { cancelOrder, markPaid, moveOrder, recordActualWeights } from './orderChanges.ts'
import type { ActualWeights } from './orderChanges.ts'
import { loadPage } from './pages.ts'
import type { Range } from './pages.ts'

/** How the admin looks at orders: what waits for an answer, what is being worked on, and what is over. */
const GROUPS: Record<string, (range: Range) => ReturnType<typeof findOrders>> = {
  new: (range) => findOrders(['pending'], range),
  active: (range) => findOrders(['confirmed', 'preparing', 'out_for_delivery'], range),
  receipts: findOrdersWithNewReceipt,
  delivered: (range) => findOrders(['delivered'], range),
  cancelled: (range) => findOrders(['cancelled'], range),
}
export const ORDER_GROUPS = Object.keys(GROUPS)

const toAdminOrder = (order: OrderRow) => ({
  id: order.id,
  status: order.status,
  createdAt: order.createdAt,
  contactName: order.contactName,
  contactPhone: order.contactPhone,
  address: getAddress(order),
  notes: order.notes,
  paymentMethod: order.paymentMethod,
  paidAt: order.paidAt,
  receiptAt: order.receiptAt,
  deliveryFee: order.deliveryFee,
  total: order.total,
  items: order.items.map((item) => ({
    id: item.id,
    productId: item.productId,
    name: `${item.categoryNameAr} ${item.variantNameAr}`,
    pricePerKg: item.pricePerKg,
    requestedGrams: item.requestedGrams,
    actualGrams: item.actualGrams,
    lineTotal: item.lineTotal,
  })),
})

/** `page` starts from 1. */
export async function getOrderPage(group: string, page: number) {
  const { rows, hasMore } = await loadPage(page, GROUPS[group] ?? (() => Promise.resolve([])))
  return {
    hasMore,
    orders: rows.map((order) => ({
      id: order.id,
      status: order.status,
      createdAt: order.createdAt,
      contactName: order.contactName,
      paymentMethod: order.paymentMethod,
      paidAt: order.paidAt,
      receiptAt: order.receiptAt,
      total: order.total,
      itemCount: order._count.items,
    })),
  }
}

export async function getOrder(id: number) {
  const order = await findOrder(id)
  if (!order) throw new BusinessError('not_found')
  return toAdminOrder(order)
}

/** What waits for the admin. It changes with every new order and every new receipt. */
export async function getSummary() {
  const [pending, receipts] = await Promise.all([findPendingSummary(), findReceiptSummary()])
  return { pending, receipts }
}

type Move = Parameters<typeof moveOrder>[2]
export const moveAdminOrder = async (id: number, userId: number, move: Move) =>
  toAdminOrder(await moveOrder(id, userId, move))
export const weighAdminOrder = async (id: number, userId: number, input: ActualWeights) =>
  toAdminOrder(await recordActualWeights(id, userId, input))
export const payAdminOrder = async (id: number, userId: number) => toAdminOrder(await markPaid(id, userId))
export const cancelAdminOrder = async (id: number, userId: number) => toAdminOrder(await cancelOrder(id, userId))
