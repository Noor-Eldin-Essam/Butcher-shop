import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Product } from '../src/api/catalog.ts'
import { filterProducts, readFilters } from '../src/routes/catalog/filterProducts.ts'

const product = (id: number, category: string, variant: string): Product => ({
  id,
  category,
  variant,
  pricePerKg: 40000,
  inStock: true,
  descriptionAr: null,
  descriptionEn: null,
  imageUrl: null,
})
const products = [product(1, 'angus', 'mince'), product(2, 'angus', 'steak'), product(3, 'wagyu', 'steak')]
const shownFor = (search: string) => filterProducts(products, readFilters(new URLSearchParams(search))).map(({ id }) => id)

test('filters by meat, by cut, and by both', () => {
  assert.deepEqual(shownFor(''), [1, 2, 3])
  assert.deepEqual(shownFor('category=angus'), [1, 2])
  assert.deepEqual(shownFor('variant=steak'), [2, 3])
  assert.deepEqual(shownFor('category=wagyu&variant=steak'), [3])
  assert.deepEqual(shownFor('category=wagyu&variant=mince'), [])
})

test('an empty filter shows everything, and one that does not exist shows nothing', () => {
  assert.deepEqual(shownFor('category=&variant='), [1, 2, 3])
  assert.deepEqual(shownFor('category=chicken'), [])
  assert.deepEqual(shownFor('category=__proto__'), [])
})
