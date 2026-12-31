import { request } from './client.ts'

export type CatalogItem = { slug: string; nameAr: string; nameEn: string }

export type Product = {
  id: number
  /** Slugs from the two lists */
  category: string
  variant: string
  /** In piasters */
  pricePerKg: number
  inStock: boolean
  descriptionAr: string | null
  descriptionEn: string | null
  /** The first one is on the card */
  imageUrls: string[]
}

export type Catalog = { categories: CatalogItem[]; variants: CatalogItem[]; products: Product[] }

export async function getCatalog(signal: AbortSignal): Promise<Catalog> {
  return (await request('/store/catalog', { signal })) as Catalog
}
