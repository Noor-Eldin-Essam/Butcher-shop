import type { Catalog, CatalogItem, Product } from '../api/catalog.ts'
import type { OrderItem } from '../api/orders.ts'
import type { Language } from './language.ts'

export const getName = (item: CatalogItem, language: Language) => (language === 'ar' ? item.nameAr : item.nameEn)

/** What a product is called: «أنجوس مفروم», "Angus Mince". */
export function getProductNames({ categories, variants }: Catalog, product: Product, language: Language) {
  const nameOf = (items: CatalogItem[], slug: string) => {
    const item = items.find((candidate) => candidate.slug === slug)
    return item ? getName(item, language) : ''
  }
  const category = nameOf(categories, product.category)
  return { category, full: `${category} ${nameOf(variants, product.variant)}` }
}

/** The name the product had when it was ordered. */
export const getOrderItemName = (item: OrderItem, language: Language) =>
  language === 'ar' ? `${item.categoryNameAr} ${item.variantNameAr}` : `${item.categoryNameEn} ${item.variantNameEn}`
