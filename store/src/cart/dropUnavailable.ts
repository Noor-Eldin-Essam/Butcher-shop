import type { Product } from '../api/catalog.ts'
import { getCart, setCartItems } from './cartStore.ts'

/** Takes out what is hidden or sold out by now. Returns whether there was any, and which ones are still known. */
export function dropUnavailable(products: Product[]) {
  const { items } = getCart()
  const forSale = new Set(products.filter(({ inStock }) => inStock).map(({ id }) => id))
  const kept = items.filter(({ productId }) => forSale.has(productId))
  if (kept.length === items.length) return { hasDropped: false, soldOut: [] }

  setCartItems(kept)
  const dropped = new Set(items.map(({ productId }) => productId))
  return { hasDropped: true, soldOut: products.filter(({ id, inStock }) => !inStock && dropped.has(id)) }
}
