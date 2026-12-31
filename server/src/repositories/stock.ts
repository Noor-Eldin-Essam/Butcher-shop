import { prisma } from '../data/client.ts'
import type { StockReason } from '../data/generated/enums.ts'

export type StockEntry = { productId: number; userId: number; reason: StockReason; note: string | null }

/** Adds to the stock, or takes from it, and records why. Changes nothing and returns false if too little is left. */
export function changeStock(entry: StockEntry & { changeGrams: number }): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.product.updateMany({
      where: { id: entry.productId, stockGrams: { gte: -entry.changeGrams } },
      data: { stockGrams: { increment: entry.changeGrams } },
    })
    if (count === 0) return false
    await tx.stockMovement.create({ data: entry })
    return true
  })
}

/** Sets the stock to what was counted and records the difference. The row is locked, so no change slips in between. */
export async function setStock({ countedGrams, ...entry }: StockEntry & { countedGrams: number }): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const [product] = await tx.$queryRaw<{ stockGrams: number }[]>`
      SELECT stock_grams AS "stockGrams" FROM products WHERE id = ${entry.productId} FOR UPDATE`
    const changeGrams = countedGrams - (product?.stockGrams ?? countedGrams)
    if (changeGrams === 0) return
    await tx.product.update({ where: { id: entry.productId }, data: { stockGrams: countedGrams } })
    await tx.stockMovement.create({ data: { ...entry, changeGrams } })
  })
}

export function findLatestMovements(productId: number, limit: number) {
  return prisma.stockMovement.findMany({
    where: { productId },
    orderBy: { id: 'desc' },
    take: limit,
    include: { user: { select: { name: true } } },
  })
}
