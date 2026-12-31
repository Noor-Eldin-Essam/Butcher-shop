import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const url = await startServer(app)

type Listed = { slug: string; nameAr: string; nameEn: string }
type Product = { category: string; variant: string; pricePerKg: number; inStock: boolean }
type Catalog = { categories: Listed[]; variants: Listed[]; products: Product[] }

async function getCatalog(): Promise<Catalog> {
  const response = await fetch(`${url}/api/store/catalog`)
  assert.equal(response.status, 200)
  return (await response.json()) as Catalog
}

const slugs = (items: Listed[]) => items.map(({ slug }) => slug)
const names = ({ products }: Catalog) => products.map(({ category, variant }) => `${category} ${variant}`)

beforeEach(async () => {
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.variant.deleteMany()
  // Added in the opposite of their order, so the order cannot come from the ids
  for (const [slug, sortOrder] of [['wagyu', 1], ['angus', 0]] as const) {
    await prisma.category.create({ data: { slug, nameAr: `نوع ${slug}`, nameEn: slug, sortOrder } })
  }
  for (const [slug, sortOrder] of [['steak', 1], ['mince', 0]] as const) {
    await prisma.variant.create({ data: { slug, nameAr: `تقطيعة ${slug}`, nameEn: slug, sortOrder } })
  }
})

const addProduct = (category: string, variant: string, details: { stockGrams?: number; isActive?: boolean } = {}) =>
  prisma.product.create({
    data: {
      category: { connect: { slug: category } },
      variant: { connect: { slug: variant } },
      pricePerKg: 39950,
      stockGrams: 5000,
      ...details,
    },
  })

test('sends products and lists in the order the admin chose, with both languages', async () => {
  // The first product has only the last variant, so the variants cannot come in the order of the products
  await addProduct('angus', 'steak')
  await addProduct('wagyu', 'steak')
  await addProduct('wagyu', 'mince')
  const catalog = await getCatalog()
  assert.deepEqual(names(catalog), ['angus steak', 'wagyu mince', 'wagyu steak'])
  assert.deepEqual(slugs(catalog.categories), ['angus', 'wagyu'])
  assert.deepEqual(slugs(catalog.variants), ['mince', 'steak'])
  assert.deepEqual(catalog.categories[0], { slug: 'angus', nameAr: 'نوع angus', nameEn: 'angus' })
  assert.equal(catalog.products[0]?.pricePerKg, 39950)
})

test('leaves out what is hidden, by the product, its category or its variant', async () => {
  await addProduct('angus', 'mince')
  await addProduct('angus', 'steak', { isActive: false })
  await addProduct('wagyu', 'mince')
  assert.deepEqual(names(await getCatalog()), ['angus mince', 'wagyu mince'])

  await prisma.category.update({ where: { slug: 'wagyu' }, data: { isActive: false } })
  assert.deepEqual(names(await getCatalog()), ['angus mince'])

  await prisma.variant.update({ where: { slug: 'mince' }, data: { isActive: false } })
  assert.deepEqual(await getCatalog(), { categories: [], variants: [], products: [] })
})

test('leaves out a category or a variant that has nothing to show', async () => {
  await addProduct('angus', 'mince')
  await addProduct('wagyu', 'steak', { isActive: false })
  const catalog = await getCatalog()
  assert.deepEqual(slugs(catalog.categories), ['angus'])
  assert.deepEqual(slugs(catalog.variants), ['mince'])
})

test('a product is in stock from a quarter kilo', async () => {
  await addProduct('angus', 'mince', { stockGrams: 249 })
  await addProduct('angus', 'steak', { stockGrams: 250 })
  await addProduct('wagyu', 'steak', { stockGrams: 0 })
  assert.deepEqual((await getCatalog()).products.map(({ inStock }) => inStock), [false, true, false])
})

test('never says how much is left', async () => {
  await addProduct('angus', 'mince', { stockGrams: 7777 })
  const text = await (await fetch(`${url}/api/store/catalog`)).text()
  assert.doesNotMatch(text, /7777|stock_?grams|stockLevel|hiddenBy/i)
  assert.deepEqual(Object.keys((JSON.parse(text) as Catalog).products[0] ?? {}).toSorted(), [
    'category', 'descriptionAr', 'descriptionEn', 'id', 'imageUrls', 'inStock', 'pricePerKg', 'variant',
  ])
})
