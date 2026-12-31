import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Product } from '../src/api/products.ts'
import { moveItem } from '../src/routes/catalog-lists/moveItem.ts'
import { filterProducts, groupByCategory } from '../src/routes/products/filterProducts.ts'

const product = (id: number, categoryId: number, variantId: number): Product => ({
  id,
  category: { id: categoryId, nameAr: `نوع ${categoryId}` },
  variant: { id: variantId, nameAr: `تقطيعة ${variantId}` },
  pricePerKg: 40000,
  stockGrams: 0,
  stockLevel: 'out',
  descriptionAr: null,
  descriptionEn: null,
  imageUrl: null,
  isActive: true,
  hiddenBy: null,
})
const products = [product(1, 1, 1), product(2, 1, 2), product(3, 2, 1)]
const idsOf = (list: { id: number }[]) => list.map(({ id }) => id)

test('filters by category, by variant, and by both', () => {
  assert.deepEqual(idsOf(filterProducts(products, null, null)), [1, 2, 3])
  assert.deepEqual(idsOf(filterProducts(products, '1', null)), [1, 2])
  assert.deepEqual(idsOf(filterProducts(products, null, '1')), [1, 3])
  assert.deepEqual(idsOf(filterProducts(products, '1', '2')), [2])
  assert.deepEqual(filterProducts(products, 'made-up', null), [])
})

test('groups by category in the order the products came', () => {
  assert.deepEqual(groupByCategory(products).map((group) => idsOf(group.products)), [[1, 2], [3]])
})

test('moves an item one place, and not past the ends', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, 1), ['b', 'a', 'c'])
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b'])
  assert.deepEqual(moveItem(['a', 'b', 'c'], 0, -1), ['a', 'b', 'c'])
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 1), ['a', 'b', 'c'])
})
