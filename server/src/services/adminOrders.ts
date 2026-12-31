import { findOrder, findOrders, findPendingSummary } from '../repositories/orders.ts'
import type { OrderRow } from '../repositories/orders.ts'
import { BusinessError } from './errors.ts'
import { cancelOrder, markPaid, moveOrder, recordActualWeights } from './orderChanges.ts'
import type { ActualWeights, OrderStatus } from './orderChanges.ts'

const PAGE_SIZE = 30

/** How the admin looks at orders: what waits for an answer, what is being worked on, and what is over. */
const GROUPS: Record<string, OrderStatus[]> = {
  new: ['pending'],
  active: ['confirmed', 'preparing', 'out_for_delivery'],
  delivered: ['delivered'],
  cancelled: ['cancelled'],
}
export const ORDER_GROUPS = Object.keys(GROUPS)

const toAdminOrder = (order: OrderRow) => ({
  id: order.id,
  status: order.status,
  createdAt: order.createdAt,
  contactName: order.contactName,
  contactPhone: order.contactPhone,
  address: order.address,
  notes: order.notes,
  paymentMethod: order.paymentMethod,
  paidAt: order.paidAt,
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
  // One more than is shown, to know whether there is a next page
  const found = await findOrders({ statuses: GROUPS[group] ?? [], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE + 1 })
  return {
    hasMore: found.length > PAGE_SIZE,
    orders: found.slice(0, PAGE_SIZE).map((order) => ({
      id: order.id,
      status: order.status,
      createdAt: order.createdAt,
      contactName: order.contactName,
      paymentMethod: order.paymentMethod,
      paidAt: order.paidAt,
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

export const getPendingSummary = () => findPendingSummary()

type Move = Parameters<typeof moveOrder>[2]
export const moveAdminOrder = async (id: number, userId: number, move: Move) =>
  toAdminOrder(await moveOrder(id, userId, move))
export const weighAdminOrder = async (id: number, userId: number, input: ActualWeights) =>
  toAdminOrder(await recordActualWeights(id, userId, input))
export const payAdminOrder = async (id: number, userId: number) => toAdminOrder(await markPaid(id, userId))
export const cancelAdminOrder = async (id: number, userId: number) => toAdminOrder(await cancelOrder(id, userId))
