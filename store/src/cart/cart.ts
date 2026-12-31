import type { Product } from '../api/catalog.ts'

/** The smallest weight, and the step between weights. */
export const WEIGHT_STEP_GRAMS = 250
export const MAX_GRAMS = 50_000

export type CartItem = { productId: number; grams: number }

/** The request id changes with every change to the items, so sending the same cart twice makes one order. */
export type Cart = { requestId: string; items: CartItem[] }

export type CartLine = { product: Product; grams: number; total: number }

/** crypto.randomUUID works on HTTPS only, and a phone may open the development copy without it. */
function createRequestId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-')
}

export const createCart = (items: CartItem[] = []): Cart => ({ requestId: createRequestId(), items })

const isWeight = (value: unknown): value is number =>
  typeof value === 'number' && value > 0 && value <= MAX_GRAMS && value % WEIGHT_STEP_GRAMS === 0

const isItem = (value: unknown): value is CartItem =>
  typeof value === 'object' && value !== null && 'productId' in value && 'grams' in value &&
  Number.isInteger(value.productId) && isWeight(value.grams)

/** What was saved in the browser. Anybody can edit it there, so whatever is not a cart becomes an empty one. */
export function parseCart(saved: string | null): Cart {
  try {
    const cart: unknown = JSON.parse(saved ?? 'null')
    if (typeof cart !== 'object' || cart === null || !('requestId' in cart) || !('items' in cart)) return createCart()
    const { requestId, items } = cart
    if (typeof requestId !== 'string' || !Array.isArray(items) || !items.every(isItem)) return createCart()
    const isUnique = new Set(items.map(({ productId }) => productId)).size === items.length
    return isUnique ? { requestId, items } : createCart()
  } catch {
    return createCart()
  }
}

/** A new product goes to the end. One that is there keeps its place. */
export function setItem(items: CartItem[], productId: number, grams: number): CartItem[] {
  const isThere = items.some((item) => item.productId === productId)
  if (!isThere) return [...items, { productId, grams }]
  return items.map((item) => (item.productId === productId ? { productId, grams } : item))
}

/** For display. The server works out the price again, in the same way, and its answer is the one that counts. */
export const getLineTotal = (pricePerKg: number, grams: number) => Math.round((pricePerKg * grams) / 1000)

/** The items that can still be ordered, with today's prices. */
export function getCartLines(items: CartItem[], products: Product[]): CartLine[] {
  return items.flatMap(({ productId, grams }) => {
    const product = products.find(({ id }) => id === productId)
    return product?.inStock ? { product, grams, total: getLineTotal(product.pricePerKg, grams) } : []
  })
}

export const getItemsTotal = (lines: { total: number }[]) => lines.reduce((sum, { total }) => sum + total, 0)
