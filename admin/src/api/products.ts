import { request, upload } from './client.ts'
import type { UploadOptions } from './client.ts'

export type Product = {
  id: number
  category: { id: number; nameAr: string }
  variant: { id: number; nameAr: string }
  /** In piasters */
  pricePerKg: number
  stockGrams: number
  stockLevel: 'out' | 'low' | 'ok'
  descriptionAr: string | null
  descriptionEn: string | null
  /** The first one is on the store's card */
  imageUrls: string[]
  isActive: boolean
  /** What keeps it out of the store: itself, its category or its variant */
  hiddenBy: 'product' | 'category' | 'variant' | null
}

export type ProductDetails = Pick<Product, 'pricePerKg' | 'descriptionAr' | 'descriptionEn'>

/** `adjustment` is a count: its weight is what is really there, not a difference. */
export type StockEntry = { reason: 'purchase' | 'waste' | 'adjustment'; grams: number; note: string | null }

export type StockMovement = {
  id: number
  changeGrams: number
  reason: StockEntry['reason'] | 'sale' | 'cancellation'
  note: string | null
  createdAt: string
  /** For a sale or a cancellation */
  orderId: number | null
  userName: string | null
}

export async function getProducts(): Promise<Product[]> {
  const { products } = (await request('/admin/products')) as { products: Product[] }
  return products
}

export async function addProduct(details: ProductDetails & { categoryId: number; variantId: number }): Promise<Product> {
  const { product } = (await request('/admin/products', { method: 'POST', body: details })) as { product: Product }
  return product
}

export async function changeProduct(id: number, changes: ProductDetails & { isActive: boolean }): Promise<void> {
  await request(`/admin/products/${id}`, { method: 'PATCH', body: changes })
}

export async function addProductImage(id: number, file: File, options: UploadOptions): Promise<void> {
  await upload(`/admin/products/${id}/images`, file, options)
}

/** An image is named by the last part of its own address. */
const getImagePath = (productId: number, imageUrl: string) =>
  `/admin/products/${productId}/images/${imageUrl.slice(imageUrl.lastIndexOf('/') + 1)}`

export async function setMainImage(productId: number, imageUrl: string): Promise<void> {
  await request(`${getImagePath(productId, imageUrl)}/main`, { method: 'PUT' })
}

export async function removeProductImage(productId: number, imageUrl: string): Promise<void> {
  await request(getImagePath(productId, imageUrl), { method: 'DELETE' })
}

export async function getStockMovements(productId: number): Promise<StockMovement[]> {
  const { movements } = (await request(`/admin/products/${productId}/stock`)) as { movements: StockMovement[] }
  return movements
}

export async function recordStock(productId: number, entry: StockEntry): Promise<void> {
  await request(`/admin/products/${productId}/stock`, { method: 'POST', body: entry })
}
