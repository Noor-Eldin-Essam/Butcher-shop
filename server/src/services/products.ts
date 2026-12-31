import { DuplicateRowError, MissingRowError } from '../repositories/errors.ts'
import { createProduct, findAllProducts, findProduct, updateProduct } from '../repositories/products.ts'
import type { ProductChanges, ProductDetails } from '../repositories/products.ts'
import { BusinessError } from './errors.ts'
import { getStockLevel } from './stock.ts'

// 20,000 EGP. Far above any real price, it stops a slip of the finger and keeps order totals within the column's range
const MAX_PRICE_PER_KG = 2_000_000

type ProductRow = NonNullable<Awaited<ReturnType<typeof findProduct>>>

/** What keeps the product out of the store, if anything. */
function getHiddenBy(product: ProductRow): 'product' | 'category' | 'variant' | null {
  if (!product.isActive) return 'product'
  if (!product.category.isActive) return 'category'
  if (!product.variant.isActive) return 'variant'
  return null
}

export const isProductVisible = (product: ProductRow) => getHiddenBy(product) === null

const toAdminProduct = (product: ProductRow) => ({
  id: product.id,
  category: { id: product.category.id, nameAr: product.category.nameAr },
  variant: { id: product.variant.id, nameAr: product.variant.nameAr },
  pricePerKg: product.pricePerKg,
  stockGrams: product.stockGrams,
  stockLevel: getStockLevel(product.stockGrams),
  descriptionAr: product.descriptionAr,
  descriptionEn: product.descriptionEn,
  imageUrls: product.imageUrls,
  isActive: product.isActive,
  hiddenBy: getHiddenBy(product),
})

export type AdminProduct = ReturnType<typeof toAdminProduct>

function checkPrice(pricePerKg: number) {
  if (!Number.isInteger(pricePerKg) || pricePerKg <= 0 || pricePerKg > MAX_PRICE_PER_KG) {
    throw new BusinessError('invalid_price')
  }
}

const toBusinessError = (error: unknown) => {
  if (error instanceof DuplicateRowError) return new BusinessError('product_exists')
  if (error instanceof MissingRowError) return new BusinessError('not_found')
  return error
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  return (await findAllProducts()).map(toAdminProduct)
}

export async function getAdminProduct(id: number): Promise<AdminProduct> {
  const product = await findProduct(id)
  if (!product) throw new BusinessError('not_found')
  return toAdminProduct(product)
}

/** Stock starts at zero: it only changes through services/stock.ts, which records the reason. */
export async function addProduct(details: ProductDetails): Promise<AdminProduct> {
  checkPrice(details.pricePerKg)
  try {
    return toAdminProduct(await createProduct(details))
  } catch (error) {
    throw toBusinessError(error)
  }
}

export async function changeProduct(id: number, changes: ProductChanges): Promise<AdminProduct> {
  if (changes.pricePerKg !== undefined) checkPrice(changes.pricePerKg)
  try {
    return toAdminProduct(await updateProduct(id, changes))
  } catch (error) {
    throw toBusinessError(error)
  }
}
