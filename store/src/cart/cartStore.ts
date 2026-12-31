import { createCart, parseCart } from './cart.ts'
import type { Cart, CartItem } from './cart.ts'

const KEY = 'cart'

/** The browser may refuse storage, such as in some private windows. The cart then lasts until the page is closed. */
function readSaved(): string | null {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

function save(cart: Cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart))
  } catch {
    // Stays in memory
  }
}

let current = parseCart(readSaved())
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

/** Another tab changed the cart. The key is null when everything was cleared. */
function handleStorage({ key }: StorageEvent) {
  if (key !== KEY && key !== null) return
  current = parseCart(readSaved())
  notify()
}

export const getCart = () => current

export function setCartItems(items: CartItem[]) {
  current = createCart(items)
  save(current)
  notify()
}

/** After an order. A cart that has changed since then, in another tab, stays. */
export function emptyOrderedCart(requestId: string) {
  if (current.requestId === requestId) setCartItems([])
}

export function subscribeToCart(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', handleStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0) window.removeEventListener('storage', handleStorage)
  }
}
