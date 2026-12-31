import type { Product } from '../../api/catalog.ts'

/** The slugs chosen in the address, or null for all. */
export type Filters = { category: string | null; variant: string | null }

/** An empty value counts as no filter. One that does not exist matches nothing. */
export const readFilters = (params: URLSearchParams): Filters => ({
  category: params.get('category') || null,
  variant: params.get('variant') || null,
})

export function filterProducts(products: Product[], { category, variant }: Filters): Product[] {
  return products.filter(
    (product) => (!category || product.category === category) && (!variant || product.variant === variant),
  )
}
