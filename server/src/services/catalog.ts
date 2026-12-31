import { findVisibleProducts } from '../repositories/catalog.ts'
import { MIN_ORDER_GRAMS } from './stock.ts'

type Named = { id: number; sortOrder: number; slug: string; nameAr: string; nameEn: string }

/** Each item once, in the admin's order, with only what customers may see. */
function toFilter(items: Named[]) {
  const unique = [...new Map(items.map((item) => [item.id, item])).values()]
  return unique
    .toSorted((a, b) => a.sortOrder - b.sortOrder || a.id - b.id)
    .map(({ slug, nameAr, nameEn }) => ({ slug, nameAr, nameEn }))
}

/**
 * The catalog as customers see it. The lists come from the products, so no filter leads to an empty page.
 * How much is left is the owner's business: customers only learn whether they can order the smallest weight.
 */
export async function getStoreCatalog() {
  const products = await findVisibleProducts()
  return {
    categories: toFilter(products.map((product) => product.category)),
    variants: toFilter(products.map((product) => product.variant)),
    products: products.map((product) => ({
      id: product.id,
      category: product.category.slug,
      variant: product.variant.slug,
      pricePerKg: product.pricePerKg,
      inStock: product.stockGrams >= MIN_ORDER_GRAMS,
      descriptionAr: product.descriptionAr,
      descriptionEn: product.descriptionEn,
      imageUrls: product.imageUrls,
    })),
  }
}
