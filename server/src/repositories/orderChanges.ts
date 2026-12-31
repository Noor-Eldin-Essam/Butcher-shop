import { prisma } from '../data/client.ts'
import type { OrderStatus, StockReason } from '../data/generated/enums.ts'
import { itemsInOrder } from './orders.ts'
import type { OrderRow } from './orders.ts'


/** What a change is decided on. Both are locked, so they stay true until the change is saved. */
export type CurrentOrder = { order: OrderRow; stockGrams: Map<number, number> }

export type OrderChange = {
  status?: OrderStatus
  paidAt?: Date
  receiptFile?: string
  receiptAt?: Date
  total?: number
  items?: { id: number; actualGrams: number; lineTotal: number }[]
  /** Plus back into the stock, minus out of it. Each one is recorded with this order */
  stock?: { productId: number; changeGrams: number; reason: StockReason }[]
}

/**
 * Changes an order and the stock together, all or nothing. `decide` turns what is there now into the change, or throws
 * to refuse it. Null when there is no such order.
 */
export function changeOrder(id: number, userId: number, decide: (current: CurrentOrder) => OrderChange) {
  return prisma.$transaction(async (tx) => {
    // The order first and then its products by id, so changes wait for each other instead of getting stuck
    await tx.$queryRaw`SELECT id FROM orders WHERE id = ${id} FOR UPDATE`
    const order = await tx.order.findUnique({ where: { id }, include: itemsInOrder })
    if (!order) return null
    const productIds = order.items.map((item) => item.productId)
    const products = await tx.$queryRaw<{ id: number; stockGrams: number }[]>`
      SELECT id, stock_grams AS "stockGrams" FROM products WHERE id = ANY(${productIds}) ORDER BY id FOR NO KEY UPDATE`

    const stockGrams = new Map(products.map((product) => [product.id, product.stockGrams]))
    const { items = [], stock = [], ...changes } = decide({ order, stockGrams })
    for (const { id: itemId, ...weight } of items) await tx.orderItem.update({ where: { id: itemId }, data: weight })
    for (const { productId, changeGrams } of stock) {
      await tx.product.update({ where: { id: productId }, data: { stockGrams: { increment: changeGrams } } })
    }
    await tx.stockMovement.createMany({ data: stock.map((movement) => ({ ...movement, orderId: id, userId })) })
    return tx.order.update({ where: { id }, data: changes, include: itemsInOrder })
  })
}
