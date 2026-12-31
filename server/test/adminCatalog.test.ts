import assert from 'node:assert/strict'
import { before, beforeEach, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { createSession } = await import('../src/repositories/sessions.ts')
const { createHash } = await import('node:crypto')
const url = await startServer(app)

type Item = { id: number; nameAr: string; nameEn: string; slug: string; isActive: boolean }
type Product = { id: number; pricePerKg: number; stockGrams: number; stockLevel: string; hiddenBy: string | null }
type Movement = { changeGrams: number; reason: string; note: string | null; userName: string | null; createdAt: string }
type Answer = { status: number; body: { error?: string; item: Item; items: Item[]; product: Product; products: Product[]; movements: Movement[] } }

const cookies = { admin: 'session=admin-token', customer: 'session=customer-token', nobody: '' }

before(async () => {
  for (const role of ['admin', 'customer'] as const) {
    const user = await prisma.user.create({
      data: { name: `The ${role}`, email: `${role}@example.com`, passwordHash: 'x', role },
    })
    const tokenHash = createHash('sha256').update(`${role}-token`).digest('hex')
    await createSession({ tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 60_000) })
  }
})

beforeEach(async () => {
  await prisma.stockMovement.deleteMany()
  await prisma.product.deleteMany()
  await prisma.category.deleteMany()
  await prisma.variant.deleteMany()
})

async function call(method: string, path: string, body?: unknown, who: keyof typeof cookies = 'admin'): Promise<Answer> {
  const response = await fetch(`${url}/api/admin${path}`, {
    method,
    headers: { cookie: cookies[who], ...(body !== undefined && { 'content-type': 'application/json' }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
  const text = await response.text()
  return { status: response.status, body: (text.startsWith('{') ? JSON.parse(text) : {}) as Answer['body'] }
}

const addCategory = async (nameEn = 'Angus') => (await call('POST', '/categories', { nameAr: 'نوع', nameEn })).body.item
const addVariant = async (nameEn = 'Mince') => (await call('POST', '/variants', { nameAr: 'تقطيعة', nameEn })).body.item

async function addProduct() {
  const [category, variant] = [await addCategory(), await addVariant()]
  const { body } = await call('POST', '/products', { categoryId: category.id, variantId: variant.id, pricePerKg: 40000 })
  return { category, variant, product: body.product }
}

const refuses = async (answer: Promise<Answer>, status: number, error: string) => {
  const { status: actual, body } = await answer
  assert.deepEqual({ status: actual, error: body.error }, { status, error })
}
const stockOf = async (id: number) => (await prisma.product.findUniqueOrThrow({ where: { id } })).stockGrams

test('adds names in order, trimmed, with a slug from the English name', async () => {
  const { status, body } = await call('POST', '/variants', { nameAr: '  كباب   حلة ', nameEn: ' Kebab  Hallá! ' })
  assert.equal(status, 201)
  assert.equal(body.item.nameAr, 'كباب حلة')
  assert.equal(body.item.slug, 'kebab-halla')
  await addVariant('Steak')
  const names = (await call('GET', '/variants')).body.items.map((item) => item.nameEn)
  assert.deepEqual(names, ['Kebab Hallá!', 'Steak'])
})

test('refuses a name that is empty, too long, or has no English letters for the slug', async () => {
  const names = [
    { nameAr: ' ', nameEn: 'Angus' },
    { nameAr: 'نوع', nameEn: '' },
    { nameAr: 'نوع', nameEn: 'أنجوس' },
    { nameAr: 'ن'.repeat(41), nameEn: 'Angus' },
    { nameAr: 'نو\0ع', nameEn: 'Angus' },
  ]
  for (const name of names) await refuses(call('POST', '/categories', name), 400, 'invalid_name')
  await refuses(call('POST', '/categories', { nameAr: 'نوع' }), 400, 'invalid_request')
})

test('refuses a name that is taken, and renaming keeps the slug', async () => {
  const angus = await addCategory('Angus')
  await refuses(call('POST', '/categories', { nameAr: 'تاني', nameEn: 'ANGUS' }), 409, 'name_taken')
  const wagyu = await addCategory('Wagyu')
  await refuses(call('PATCH', `/categories/${wagyu.id}`, { nameEn: 'angus' }), 409, 'name_taken')

  const renamed = await call('PATCH', `/categories/${angus.id}`, { nameEn: 'Black Angus' })
  assert.equal(renamed.body.item.slug, 'angus')
  // Its old name is still in links, and its new one is on the screen
  await refuses(call('POST', '/categories', { nameAr: 'نوع', nameEn: 'Angus' }), 409, 'name_taken')
  await refuses(call('POST', '/categories', { nameAr: 'نوع', nameEn: 'Black Angus' }), 409, 'name_taken')
  assert.equal((await call('PATCH', `/categories/${angus.id}`, { nameEn: 'Black Angus' })).status, 200)
  await refuses(call('PATCH', '/categories/999999', { isActive: false }), 404, 'not_found')
})

test('reorders the whole list, and refuses an old copy of it', async () => {
  const items = [await addCategory('A1'), await addCategory('B2'), await addCategory('C3')]
  const ids = items.map((item) => item.id)
  assert.equal((await call('PUT', '/categories/order', { ids: ids.toReversed() })).status, 204)
  assert.deepEqual((await call('GET', '/categories')).body.items.map((item) => item.id), ids.toReversed())
  for (const wrong of [ids.slice(1), [...ids, 999999], [ids[0], ids[0], ids[1]]]) {
    await refuses(call('PUT', '/categories/order', { ids: wrong }), 409, 'list_changed')
  }
})

test('adds a product once per combination, with no stock', async () => {
  const { category, variant, product } = await addProduct()
  assert.equal(product.stockGrams, 0)
  assert.equal(product.stockLevel, 'out')
  const again = { categoryId: category.id, variantId: variant.id, pricePerKg: 50000 }
  await refuses(call('POST', '/products', again), 409, 'product_exists')
  await refuses(call('POST', '/products', { ...again, categoryId: 999999 }), 404, 'not_found')
  await refuses(call('POST', '/products', { ...again, categoryId: '1' }), 400, 'invalid_request')
})

test('refuses a price that is not a positive whole number of piasters', async () => {
  const { product } = await addProduct()
  for (const pricePerKg of [0, -1, 399.5, 2_000_001]) {
    await refuses(call('PATCH', `/products/${product.id}`, { pricePerKg }), 400, 'invalid_price')
  }
  await refuses(call('PATCH', `/products/${product.id}`, { pricePerKg: '39950' }), 400, 'invalid_request')
  const changed = await call('PATCH', `/products/${product.id}`, { pricePerKg: 39950, descriptionAr: ' طازة ' })
  assert.equal(changed.body.product.pricePerKg, 39950)
})

test('the stock cannot be changed as if it were a detail of the product', async () => {
  const { product } = await addProduct()
  await refuses(call('PATCH', `/products/${product.id}`, { stockGrams: 5000 }), 400, 'invalid_request')
  assert.equal(await stockOf(product.id), 0)
})

test('hiding a category hides its products without changing them', async () => {
  const { category, variant, product } = await addProduct()
  const hiddenBy = async () => (await call('GET', '/products')).body.products[0]?.hiddenBy
  assert.equal(await hiddenBy(), null)
  await call('PATCH', `/variants/${variant.id}`, { isActive: false })
  assert.equal(await hiddenBy(), 'variant')
  await call('PATCH', `/categories/${category.id}`, { isActive: false })
  assert.equal(await hiddenBy(), 'category')
  assert.equal((await prisma.product.findUniqueOrThrow({ where: { id: product.id } })).isActive, true)
  await call('PATCH', `/products/${product.id}`, { isActive: false })
  assert.equal(await hiddenBy(), 'product')
})

test('stock in, waste and a count each leave a line in the history', async () => {
  const { product } = await addProduct()
  const path = `/products/${product.id}/stock`
  assert.equal((await call('POST', path, { reason: 'purchase', grams: 10000 })).body.product.stockGrams, 10000)
  assert.equal((await call('POST', path, { reason: 'waste', grams: 1500, note: ' اتقطعت غلط ' })).body.product.stockGrams, 8500)
  assert.equal((await call('POST', path, { reason: 'adjustment', grams: 8000 })).body.product.stockGrams, 8000)
  // Counting what was expected is not a change
  assert.equal((await call('POST', path, { reason: 'adjustment', grams: 8000 })).status, 201)

  const { movements } = (await call('GET', path)).body
  assert.deepEqual(
    movements.map(({ reason, changeGrams, note, userName }) => ({ reason, changeGrams, note, userName })),
    [
      { reason: 'adjustment', changeGrams: -500, note: null, userName: 'The admin' },
      { reason: 'waste', changeGrams: -1500, note: 'اتقطعت غلط', userName: 'The admin' },
      { reason: 'purchase', changeGrams: 10000, note: null, userName: 'The admin' },
    ],
  )
})

test('refuses wasting more than there is, and changes nothing', async () => {
  const { product } = await addProduct()
  const path = `/products/${product.id}/stock`
  await call('POST', path, { reason: 'purchase', grams: 1000 })
  await refuses(call('POST', path, { reason: 'waste', grams: 1001 }), 409, 'insufficient_stock')
  assert.equal(await stockOf(product.id), 1000)
  assert.equal((await call('GET', path)).body.movements.length, 1)
})

test('refuses weights and reasons that make no sense', async () => {
  const { product } = await addProduct()
  const path = `/products/${product.id}/stock`
  for (const entry of [
    { reason: 'purchase', grams: 0 },
    { reason: 'purchase', grams: -5 },
    { reason: 'purchase', grams: 1.5 },
    { reason: 'purchase', grams: 1_000_001 },
    { reason: 'adjustment', grams: -1 },
  ]) {
    await refuses(call('POST', path, entry), 400, 'invalid_weight')
  }
  // Sales and cancellations come from orders only
  for (const reason of ['sale', 'cancellation', 'other']) {
    await refuses(call('POST', path, { reason, grams: 100 }), 400, 'invalid_request')
  }
  await refuses(call('POST', path, { reason: 'waste', grams: 1, note: 'x'.repeat(201) }), 400, 'invalid_request')
  await refuses(call('POST', '/products/999999/stock', { reason: 'purchase', grams: 100 }), 404, 'not_found')
  for (const id of ['abc', '0', '99999999999']) await refuses(call('GET', `/products/${id}/stock`), 404, 'not_found')
})

test('entries at the same moment all count, and the history adds up', async () => {
  const { product } = await addProduct()
  const path = `/products/${product.id}/stock`
  await Promise.all(Array.from({ length: 8 }, () => call('POST', path, { reason: 'purchase', grams: 1000 })))
  assert.equal(await stockOf(product.id), 8000)

  const wasted = await Promise.all(Array.from({ length: 10 }, () => call('POST', path, { reason: 'waste', grams: 1000 })))
  assert.equal(wasted.filter(({ status }) => status === 201).length, 8)
  assert.equal(await stockOf(product.id), 0)

  await Promise.all([
    call('POST', path, { reason: 'adjustment', grams: 5000 }),
    ...Array.from({ length: 5 }, () => call('POST', path, { reason: 'purchase', grams: 700 })),
  ])
  const sum = await prisma.stockMovement.aggregate({ _sum: { changeGrams: true } })
  assert.equal(sum._sum.changeGrams, await stockOf(product.id))
})

test('the stock level changes at a quarter kilo and at two kilos', async () => {
  const { product } = await addProduct()
  const levels = []
  for (const grams of [249, 250, 1999, 2000]) {
    const answer = await call('POST', `/products/${product.id}/stock`, { reason: 'adjustment', grams })
    levels.push(answer.body.product.stockLevel)
  }
  assert.deepEqual(levels, ['out', 'low', 'low', 'ok'])
})

test('the database refuses a movement of zero', async () => {
  const { product } = await addProduct()
  await assert.rejects(
    prisma.stockMovement.create({ data: { productId: product.id, changeGrams: 0, reason: 'purchase' } }),
    /stock_movements_change_grams_check/,
  )
})

test('every route is for the admin only', async () => {
  const routes: [string, string][] = [
    ['GET', '/categories'],
    ['POST', '/categories'],
    ['PUT', '/categories/order'],
    ['PATCH', '/categories/1'],
    ['GET', '/variants'],
    ['POST', '/variants'],
    ['GET', '/products'],
    ['POST', '/products'],
    ['PATCH', '/products/1'],
    ['GET', '/products/1/stock'],
    ['POST', '/products/1/stock'],
  ]
  for (const [method, path] of routes) {
    const body = method === 'GET' ? undefined : {}
    await refuses(call(method, path, body, 'nobody'), 401, 'unauthenticated')
    await refuses(call(method, path, body, 'customer'), 403, 'forbidden')
  }
})
