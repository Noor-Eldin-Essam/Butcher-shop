import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Product } from '../src/api/catalog.ts'
import { createCart, getCartLines, getItemsTotal, getLineTotal, parseCart, setItem } from '../src/cart/cart.ts'

const product = (id: number, pricePerKg: number, inStock = true): Product => ({
  id,
  category: 'angus',
  variant: 'mince',
  pricePerKg,
  inStock,
  descriptionAr: null,
  descriptionEn: null,
  imageUrl: null,
})

test('a kilo and a quarter at 400 a kilo costs 500', () => {
  assert.equal(getLineTotal(40000, 1250), 50000)
  assert.equal(getLineTotal(33335, 250), 8334)
})

test('changing a weight keeps the place in the cart, and a new product goes to the end', () => {
  const items = [{ productId: 1, grams: 250 }, { productId: 2, grams: 500 }]
  assert.deepEqual(setItem(items, 1, 750), [{ productId: 1, grams: 750 }, { productId: 2, grams: 500 }])
  assert.deepEqual(setItem(items, 3, 1000), [...items, { productId: 3, grams: 1000 }])
})

test('only what is for sale is counted, at the price of today', () => {
  const items = [{ productId: 1, grams: 1250 }, { productId: 2, grams: 1000 }, { productId: 3, grams: 1000 }]
  const lines = getCartLines(items, [product(1, 40000), product(2, 70000, false)])
  assert.deepEqual(lines.map((line) => [line.product.id, line.grams, line.total]), [[1, 1250, 50000]])
  assert.equal(getItemsTotal(lines), 50000)
})

test('a cart survives being saved', () => {
  const cart = createCart([{ productId: 1, grams: 1250 }])
  assert.match(cart.requestId, /^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/)
  assert.deepEqual(parseCart(JSON.stringify(cart)), cart)
  assert.notEqual(createCart().requestId, cart.requestId)
})

test('whatever else is saved there becomes an empty cart', () => {
  const withItems = (items: unknown) => JSON.stringify({ requestId: 'x', items })
  const item = { productId: 1, grams: 250 }
  const broken = [
    null, '', '{', 'null', '[]', '5', '{}', withItems(null), withItems([null]), withItems([{ productId: 1 }]),
    withItems([{ ...item, grams: 300 }]), withItems([{ ...item, grams: 0 }]), withItems([{ ...item, grams: 50_250 }]),
    withItems([{ ...item, grams: '250' }]), withItems([{ ...item, productId: 'x' }]), withItems([item, item]),
  ]
  for (const saved of broken) assert.deepEqual(parseCart(saved).items, [], String(saved))
  assert.deepEqual(parseCart(withItems([item])).items, [item])
})
