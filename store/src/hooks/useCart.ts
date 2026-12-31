import { useSyncExternalStore } from 'react'
import { setItem } from '../cart/cart.ts'
import { getCart, setCartItems, subscribeToCart } from '../cart/cartStore.ts'

const setGrams = (productId: number, grams: number) => setCartItems(setItem(getCart().items, productId, grams))

const removeItem = (productId: number) =>
  setCartItems(getCart().items.filter((item) => item.productId !== productId))

/** The cart in this browser. It is the same in every tab, and stays after the page is closed. */
export function useCart() {
  const { items } = useSyncExternalStore(subscribeToCart, getCart)
  return { items, setGrams, removeItem }
}
