import { prisma } from '../data/client.ts'

const listed = { isActive: true }

/** What the store may show: neither the product, its category nor its variant is hidden. In the order of the lists. */
export function findVisibleProducts() {
  return prisma.product.findMany({
    where: { ...listed, category: listed, variant: listed },
    include: { category: true, variant: true },
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { categoryId: 'asc' },
      { variant: { sortOrder: 'asc' } },
      { variantId: 'asc' },
    ],
  })
}
