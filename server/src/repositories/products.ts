import { prisma } from '../data/client.ts'
import { MissingRowError, translateErrors } from './errors.ts'

export type ProductChanges = Partial<{
  pricePerKg: number
  descriptionAr: string | null
  descriptionEn: string | null
  isActive: boolean
}>
export type ProductDetails = ProductChanges & { categoryId: number; variantId: number; pricePerKg: number }

const include = { category: true, variant: true }

export function findAllProducts() {
  return prisma.product.findMany({
    include,
    orderBy: [
      { category: { sortOrder: 'asc' } },
      { categoryId: 'asc' },
      { variant: { sortOrder: 'asc' } },
      { variantId: 'asc' },
    ],
  })
}

export function findProduct(id: number) {
  return prisma.product.findUnique({ where: { id }, include })
}

export function createProduct(details: ProductDetails) {
  return translateErrors(prisma.product.create({ data: details, include }))
}

export function updateProduct(id: number, changes: ProductChanges) {
  return translateErrors(prisma.product.update({ where: { id }, data: changes, include }))
}

/** Returns the old one. The row is locked, so of two changes at once, each one gets the image that it replaced. */
export function replaceImageUrl(id: number, imageUrl: string | null): Promise<string | null> {
  return prisma.$transaction(async (tx) => {
    const [product] = await tx.$queryRaw<{ imageUrl: string | null }[]>`
      SELECT image_url AS "imageUrl" FROM products WHERE id = ${id} FOR UPDATE`
    if (!product) throw new MissingRowError('Row not found')
    await tx.product.update({ where: { id }, data: { imageUrl } })
    return product.imageUrl
  })
}
