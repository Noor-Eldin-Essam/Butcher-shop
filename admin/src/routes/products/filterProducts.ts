import type { Product } from '../../api/products.ts'

export type ProductGroup = { id: number; nameAr: string; products: Product[] }

/** Filters are ids from the address, or null for everything. An id that does not exist matches nothing. */
export function filterProducts(products: Product[], categoryId: string | null, variantId: string | null): Product[] {
  return products.filter(
    ({ category, variant }) =>
      (!categoryId || String(category.id) === categoryId) && (!variantId || String(variant.id) === variantId),
  )
}

/** One group per category. The server already sends the products in the order of the lists. */
export function groupByCategory(products: Product[]): ProductGroup[] {
  const groups = new Map<number, ProductGroup>()
  for (const product of products) {
    const { id, nameAr } = product.category
    const group = groups.get(id) ?? { id, nameAr, products: [] }
    group.products.push(product)
    groups.set(id, group)
  }
  return [...groups.values()]
}
