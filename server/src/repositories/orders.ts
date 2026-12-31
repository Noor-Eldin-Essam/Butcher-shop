import { prisma } from '../data/client.ts'
import type { Prisma } from '../data/generated/client.ts'
import type { OrderStatus, PaymentMethod } from '../data/generated/enums.ts'
import { rememberAddress } from './addresses.ts'
import type { SavedAddressParts } from './addresses.ts'
import type { Settings } from './settings.ts'

export const itemsInOrder = { items: { orderBy: { id: 'asc' as const } } }

const HOUR_MS = 60 * 60 * 1000

export type NewOrder = {
  contactName: string
  contactPhone: string
  address: SavedAddressParts
  notes: string | null
  paymentMethod: PaymentMethod
  deliveryFee: number
  total: number
  items: {
    productId: number
    categoryNameAr: string
    categoryNameEn: string
    variantNameAr: string
    variantNameEn: string
    pricePerKg: number
    requestedGrams: number
    lineTotal: number
  }[]
}

/** What an order is decided on. The products and the customer are locked, so it stays true until the order is saved. */
export type OrderFacts = {
  settings: Settings
  pendingCount: number
  /** In the last hour, with the cancelled ones */
  recentCount: number
  products: Awaited<ReturnType<typeof findProducts>>
}

type Transaction = Parameters<Parameters<typeof prisma.$transaction>[0]>[0]

const findProducts = (tx: Transaction, ids: number[]) =>
  tx.product.findMany({ where: { id: { in: ids } }, include: { category: true, variant: true } })

/**
 * Saves an order and its address, takes its weights from the stock and records why, all or nothing. `decide` turns the
 * facts into the order, or throws to refuse it. If this customer already made an order with this request id, returns
 * that one as it is, and `isNew` is false.
 */
export function createOrder(
  request: { userId: number; requestId: string; productIds: number[]; maxSavedAddresses: number },
  decide: (facts: OrderFacts) => NewOrder,
) {
  const { userId, requestId, productIds, maxSavedAddresses } = request
  return prisma.$transaction(
    async (tx) => {
      // One order at a time per customer, so the same request twice and the limit on pending orders both hold
      await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR NO KEY UPDATE`
      const existing = await tx.order.findUnique({
        where: { userId_requestId: { userId, requestId } },
        include: itemsInOrder,
      })
      if (existing) return { order: existing, isNew: false }

      // Always in the order of the id, so two orders for the same products cannot wait for each other
      await tx.$queryRaw`SELECT id FROM products WHERE id = ANY(${productIds}) ORDER BY id FOR NO KEY UPDATE`
      const { items, address, ...details } = decide({
        settings: await tx.shopSettings.findUniqueOrThrow({ where: { id: 1 } }),
        pendingCount: await tx.order.count({ where: { userId, status: 'pending' } }),
        recentCount: await tx.order.count({ where: { userId, createdAt: { gt: new Date(Date.now() - HOUR_MS) } } }),
        products: await findProducts(tx, productIds),
      })

      const order = await tx.order.create({
        data: { ...details, ...address, userId, requestId, items: { create: items } },
        include: itemsInOrder,
      })
      for (const { productId, requestedGrams } of items) {
        await tx.product.update({ where: { id: productId }, data: { stockGrams: { decrement: requestedGrams } } })
      }
      await tx.stockMovement.createMany({
        data: items.map(({ productId, requestedGrams }) => ({
          productId,
          orderId: order.id,
          userId,
          changeGrams: -requestedGrams,
          reason: 'sale' as const,
        })),
      })
      await rememberAddress(tx, userId, address, maxSavedAddresses)
      return { order, isNew: true }
    },
    // Orders for the same product wait in line, so a busy moment needs more than the default 2 and 5 seconds
    { maxWait: 10_000, timeout: 10_000 },
  )
}

/** Null when there is no such order, or when it belongs to somebody else. */
export function findCustomerOrder(id: number, userId: number) {
  return prisma.order.findUnique({ where: { id, userId }, include: itemsInOrder })
}

/** One page of a customer's orders, newest first. */
export function findCustomerOrders(userId: number, range: { skip: number; take: number }) {
  return prisma.order.findMany({ where: { userId }, orderBy: { id: 'desc' }, ...range, include: itemsInOrder })
}

const findOrdersWhere = (where: Prisma.OrderWhereInput, range: { skip: number; take: number }) =>
  prisma.order.findMany({ where, orderBy: { id: 'desc' }, ...range, include: { _count: { select: { items: true } } } })

/** One page of orders in any of these states, newest first. */
export const findOrders = (statuses: OrderStatus[], range: { skip: number; take: number }) =>
  findOrdersWhere({ status: { in: statuses } }, range)

/** The customer says the money was sent, and nobody has said yet that it arrived. */
const withNewReceipt = { receiptAt: { not: null }, paidAt: null, status: { not: 'cancelled' as const } }

export const findOrdersWithNewReceipt = (range: { skip: number; take: number }) =>
  findOrdersWhere(withNewReceipt, range)

export async function findReceiptSummary(): Promise<{ count: number; latestAt: Date | null }> {
  const { _count, _max } = await prisma.order.aggregate({ where: withNewReceipt, _count: true, _max: { receiptAt: true } })
  return { count: _count, latestAt: _max.receiptAt }
}

export function findOrder(id: number) {
  return prisma.order.findUnique({ where: { id }, include: itemsInOrder })
}

export type OrderRow = NonNullable<Awaited<ReturnType<typeof findOrder>>>

/** How many orders nobody has confirmed yet, and the newest of them. */
export async function findPendingSummary(): Promise<{ count: number; latestId: number | null }> {
  const { _count, _max } = await prisma.order.aggregate({
    where: { status: 'pending' },
    _count: true,
    _max: { id: true },
  })
  return { count: _count, latestId: _max.id }
}
