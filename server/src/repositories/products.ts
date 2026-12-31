import { prisma } from '../data/client.ts'
import { translateErrors } from './errors.ts'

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
