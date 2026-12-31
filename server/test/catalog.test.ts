import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { beforeEach, test } from 'node:test'
import { promisify } from 'node:util'
import { useTestDatabase } from './database.ts'

await useTestDatabase()
const { prisma } = await import('../src/data/client.ts')
const run = promisify(execFile)

let categoryId: number
let variantId: number

beforeEach(async () => {
  await prisma.stockMovement.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.variant.deleteMany()
  categoryId = (await prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } })).id
  variantId = (await prisma.variant.create({ data: { slug: 'mince', nameAr: 'مفروم', nameEn: 'Mince' } })).id
})

test('stores a product with its price and stock', async () => {
  const product = await prisma.product.create({ data: { categoryId, variantId, pricePerKg: 40000, stockGrams: 1250 } })
  assert.equal(product.pricePerKg, 40000)
  assert.equal(product.stockGrams, 1250)
  assert.equal(product.isActive, true)
})

test('rejects the same category and variant twice', async () => {
  await prisma.product.create({ data: { categoryId, variantId, pricePerKg: 40000 } })
  await assert.rejects(prisma.product.create({ data: { categoryId, variantId, pricePerKg: 50000 } }), { code: 'P2002' })
})

test('rejects a repeated slug', async () => {
  await assert.rejects(prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } }), {
    code: 'P2002',
  })
})

test('rejects a price of zero or less', async () => {
  for (const pricePerKg of [0, -1]) {
    await assert.rejects(prisma.product.create({ data: { categoryId, variantId, pricePerKg } }), /products_price_per_kg_check/)
  }
})

test('rejects negative stock, on insert and on update', async () => {
  const data = { categoryId, variantId, pricePerKg: 40000 }
  await assert.rejects(prisma.product.create({ data: { ...data, stockGrams: -1 } }), /products_stock_grams_check/)
  const { id } = await prisma.product.create({ data: { ...data, stockGrams: 250 } })
  await assert.rejects(
    prisma.product.update({ where: { id }, data: { stockGrams: { decrement: 500 } } }),
    /products_stock_grams_check/,
  )
})

test('rejects deleting a category or a variant that has products', async () => {
  await prisma.product.create({ data: { categoryId, variantId, pricePerKg: 40000 } })
  await assert.rejects(prisma.category.delete({ where: { id: categoryId } }), { code: 'P2003' })
  await assert.rejects(prisma.variant.delete({ where: { id: variantId } }), { code: 'P2003' })
})

test('seeding again adds nothing and keeps edited prices', async () => {
  await run('npm', ['run', 'db:seed'])
  const count = await prisma.product.count()
  const product = await prisma.product.findFirstOrThrow()
  await prisma.product.update({ where: { id: product.id }, data: { pricePerKg: 12345 } })

  await run('npm', ['run', 'db:seed'])
  assert.equal(await prisma.product.count(), count)
  assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).pricePerKg, 12345)
  assert.ok(await prisma.product.findFirst({ where: { stockGrams: 0 } }), 'has a sold out product')
  assert.ok(await prisma.product.findFirst({ where: { isActive: false } }), 'has a hidden product')
  const [stock, movements] = await Promise.all([
    prisma.product.aggregate({ _sum: { stockGrams: true } }),
    prisma.stockMovement.aggregate({ _sum: { changeGrams: true } }),
  ])
  assert.equal(movements._sum.changeGrams, stock._sum.stockGrams, 'the history adds up to the stock')
})
