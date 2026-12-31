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
  imageUrl: string | null
}

export type Catalog = { categories: CatalogItem[]; variants: CatalogItem[]; products: Product[] }

/** Throws when the server cannot be reached or fails. */
export async function getCatalog(signal: AbortSignal): Promise<Catalog> {
  const response = await fetch('/api/store/catalog', { signal })
  if (!response.ok) throw new Error(`The catalog did not load: ${response.status}`)
  return (await response.json()) as Catalog
}
