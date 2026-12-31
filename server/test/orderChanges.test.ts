import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { before, beforeEach, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { createSession } = await import('../src/repositories/sessions.ts')
const url = await startServer(app)

type Item = { id: number; requestedGrams: number; actualGrams: number | null; lineTotal: number }
type Order = { id: number; status: string; total: number; paidAt: string | null; items: Item[] }
type Body = { error?: string; productIds?: number[]; order: Order; orders: { id: number }[]; hasMore: boolean; pending: { count: number; latestId: number | null } }
type Answer = { status: number; body: Body }

async function call(method: string, path: string, body?: unknown, who: 'admin' | 'customer' | null = 'admin'): Promise<Answer> {
  const response = await fetch(`${url}/api${path}`, {
    method,
    headers: { ...(who && { cookie: `session=${who}-token` }), 'content-type': 'application/json' },
    ...(method !== 'GET' && { body: JSON.stringify(body ?? {}) }),
  })
  return { status: response.status, body: (await response.json()) as Body }
}

const products = { mince: 0, steak: 0 }
const STOCK = 5000

before(async () => {
  for (const role of ['admin', 'customer'] as const) {
    const user = await prisma.user.create({ data: { name: role, email: `${role}@example.com`, passwordHash: 'x', role } })
    const tokenHash = createHash('sha256').update(`${role}-token`).digest('hex')
    await createSession({ tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 600_000) })
  }
  await prisma.shopSettings.update({
    where: { id: 1 },
    data: { acceptingOrders: true, deliveryFee: 5000, contactPhone: '01000000000', instapayAccount: 'shop@instapay' },
  })
  const category = await prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } })
  for (const slug of ['mince', 'steak'] as const) {
    const variant = await prisma.variant.create({ data: { slug, nameAr: slug, nameEn: slug } })
    const data = { categoryId: category.id, variantId: variant.id, pricePerKg: 40000 }
    products[slug] = (await prisma.product.create({ data })).id
  }
})

beforeEach(async () => {
  await prisma.stockMovement.deleteMany()
  await prisma.order.deleteMany()
  await prisma.product.updateMany({ data: { stockGrams: STOCK } })
})

const stock = async () => {
  const rows = await prisma.product.findMany({ orderBy: { id: 'asc' } })
  return rows.map(({ stockGrams }) => stockGrams)
}
const refuses = async (answer: Promise<Answer>, status: number, body: Record<string, unknown>) => {
  const { status: actual, body: actualBody } = await answer
  assert.deepEqual({ status: actual, body: actualBody }, { status, body })
}

/** A customer orders 1250 grams of mince, and of steak when asked to, at 400 a kilo with 50 for delivery. */
async function placeOrder(paymentMethod = 'cash', withSteak = false): Promise<Order> {
  const items = [products.mince, ...(withSteak ? [products.steak] : [])].map((productId) => ({ productId, grams: 1250 }))
  const { status, body } = await call('POST', '/store/orders', {
    requestId: randomUUID(),
    items,
    contactName: 'منى',
    contactPhone: '01012345678',
    address: { area: 'المعادي', street: 'شارع 9', building: '12' },
    paymentMethod,
    expectedTotal: 50000 * items.length + 5000,
  }, 'customer')
  assert.equal(status, 201)
  return body.order
}

const STEPS = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered']
const move = (id: number, from: string, to: string) => call('POST', `/admin/orders/${id}/status`, { from, to })
const weigh = (order: Order, grams: number[], isConfirmed = false) =>
  call('PUT', `/admin/orders/${order.id}/weights`, {
    weights: order.items.map((item, index) => ({ itemId: item.id, grams: grams[index] })),
    isConfirmed,
  })
const cancel = (id: number) => call('POST', `/admin/orders/${id}/cancel`)
const pay = (id: number) => call('POST', `/admin/orders/${id}/paid`)

/** Moves an order forward to this state, with exactly the weights that were ordered. */
async function advance(order: Order, target: string) {
  for (const [index, from] of STEPS.slice(0, STEPS.indexOf(target)).entries()) {
    if (from === 'preparing') assert.equal((await weigh(order, order.items.map((item) => item.requestedGrams))).status, 200)
    assert.equal((await move(order.id, from, STEPS[index + 1] ?? '')).status, 200)
  }
}

test('an order goes all the way, and cash counts as paid on delivery', async () => {
  const order = await placeOrder()
  await advance(order, 'out_for_delivery')
  const { body } = await move(order.id, 'out_for_delivery', 'delivered')
  assert.equal(body.order.status, 'delivered')
  assert.notEqual(body.order.paidAt, null)
})

test('a step cannot be skipped, repeated or taken back', async () => {
  const order = await placeOrder()
  await refuses(move(order.id, 'pending', 'delivered'), 409, { error: 'order_changed' })
  await refuses(move(order.id, 'pending', 'cancelled'), 409, { error: 'order_changed' })
  await advance(order, 'confirmed')
  await refuses(move(order.id, 'pending', 'confirmed'), 409, { error: 'order_changed' })
  await refuses(move(order.id, 'confirmed', 'pending'), 409, { error: 'order_changed' })
  await refuses(move(order.id, 'x', 'confirmed'), 400, { error: 'invalid_request' })
  await refuses(move(999999, 'pending', 'confirmed'), 404, { error: 'not_found' })
})

test('of two screens that confirm the same order at once, one is told that it changed', async () => {
  const { id } = await placeOrder()
  const answers = await Promise.all([move(id, 'pending', 'confirmed'), move(id, 'pending', 'confirmed')])
  assert.deepEqual(answers.map(({ status }) => status).toSorted((a, b) => a - b), [200, 409])
})

test('a heavier weight costs more and takes the difference from the stock', async () => {
  const order = await placeOrder()
  await advance(order, 'preparing')
  const { body } = await weigh(order, [1300])
  assert.deepEqual([body.order.items[0]?.lineTotal, body.order.total], [52000, 57000])
  assert.deepEqual(await stock(), [STOCK - 1300, STOCK])

  // Weighing again counts from the last weight, and the movements add up to what was sold
  assert.equal((await weigh(order, [1200])).status, 200)
  assert.deepEqual(await stock(), [STOCK - 1200, STOCK])
  const { _sum } = await prisma.stockMovement.aggregate({ where: { orderId: order.id }, _sum: { changeGrams: true } })
  assert.equal(_sum.changeGrams, -1200)

  // The same weight is no movement
  const before = await prisma.stockMovement.count()
  assert.equal((await weigh(order, [1200])).status, 200)
  assert.equal(await prisma.stockMovement.count(), before)
})

test('a weight far from the order needs a second look', async () => {
  const order = await placeOrder()
  await advance(order, 'preparing')
  await refuses(weigh(order, [1376]), 409, { error: 'weight_needs_confirmation' })
  await refuses(weigh(order, [1124]), 409, { error: 'weight_needs_confirmation' })
  assert.equal((await weigh(order, [1375])).status, 200)
  assert.equal((await weigh(order, [2000], true)).body.order.items[0]?.actualGrams, 2000)
})

test('when there is not enough for the difference, nothing changes', async () => {
  const order = await placeOrder('cash', true)
  await advance(order, 'preparing')
  await prisma.product.update({ where: { id: products.steak }, data: { stockGrams: 40 } })
  await refuses(weigh(order, [1300, 1300]), 409, { error: 'insufficient_stock', productIds: [products.steak] })
  assert.deepEqual(await stock(), [STOCK - 1250, 40])
  assert.equal((await call('GET', `/admin/orders/${order.id}`)).body.order.items[0]?.actualGrams, null)
})

test('weights are written while preparing, for every item, before the order leaves', async () => {
  const order = await placeOrder('cash', true)
  await refuses(weigh(order, [1250, 1250]), 409, { error: 'order_changed' })
  await advance(order, 'preparing')
  await refuses(move(order.id, 'preparing', 'out_for_delivery'), 409, { error: 'weights_missing' })

  const onlyFirst = { weights: [{ itemId: order.items[0]?.id, grams: 1250 }], isConfirmed: false }
  await refuses(call('PUT', `/admin/orders/${order.id}/weights`, onlyFirst), 409, { error: 'weights_missing' })
  for (const grams of [0, -1, 1.5, 100_001]) await refuses(weigh(order, [1250, grams]), 400, { error: 'invalid_weight' })
  await refuses(call('PUT', `/admin/orders/${order.id}/weights`, { weights: [{}], isConfirmed: true }), 400, { error: 'invalid_request' })

  assert.equal((await weigh(order, [1250, 1250])).status, 200)
  assert.equal((await move(order.id, 'preparing', 'out_for_delivery')).status, 200)
  await refuses(weigh(order, [1250, 1250]), 409, { error: 'order_changed' })
})

test('cancelling gives back exactly what the order took, and only once', async () => {
  for (const status of ['pending', 'confirmed', 'preparing']) {
    const order = await placeOrder('cash', true)
    await advance(order, status)
    if (status === 'preparing') assert.equal((await weigh(order, [1300, 1200])).status, 200)
    const answers = await Promise.all([cancel(order.id), cancel(order.id)])
    assert.deepEqual(answers.map((answer) => answer.status).toSorted((a, b) => a - b), [200, 409], status)
    assert.deepEqual(await stock(), [STOCK, STOCK], status)
  }
})

test('an order that left cannot be cancelled', async () => {
  const order = await placeOrder()
  await advance(order, 'out_for_delivery')
  await refuses(cancel(order.id), 409, { error: 'order_changed' })
  await move(order.id, 'out_for_delivery', 'delivered')
  await refuses(cancel(order.id), 409, { error: 'order_changed' })
  assert.deepEqual(await stock(), [STOCK - 1250, STOCK])
})

test('a transfer is marked by the admin, after weighing, and then the weights stay', async () => {
  const order = await placeOrder('instapay')
  await refuses(pay(order.id), 409, { error: 'weights_missing' })
  await advance(order, 'preparing')
  await weigh(order, [1300])
  assert.notEqual((await pay(order.id)).body.order.paidAt, null)
  await refuses(pay(order.id), 409, { error: 'order_changed' })
  await refuses(weigh(order, [1250]), 409, { error: 'order_paid' })
  assert.equal((await cancel(order.id)).body.order.status, 'cancelled')
})

test('a transfer that did not arrive stays unpaid after delivery, and cash is not a transfer', async () => {
  const transfer = await placeOrder('instapay')
  await advance(transfer, 'delivered')
  assert.equal((await call('GET', `/admin/orders/${transfer.id}`)).body.order.paidAt, null)
  assert.equal((await pay(transfer.id)).status, 200)

  const cash = await placeOrder()
  await advance(cash, 'out_for_delivery')
  await refuses(pay(cash.id), 409, { error: 'order_changed' })
})

test('orders are listed by what they wait for, newest first, and the summary counts the new ones', async () => {
  assert.deepEqual((await call('GET', '/admin/orders/summary')).body.pending, { count: 0, latestId: null })
  const [first, second, third] = [await placeOrder(), await placeOrder(), await placeOrder()]
  await advance(first, 'preparing')
  const idsIn = async (query: string) => (await call('GET', `/admin/orders${query}`)).body.orders.map(({ id }) => id)
  assert.deepEqual(await idsIn(''), [third.id, second.id])
  assert.deepEqual(await idsIn('?group=active'), [first.id])
  assert.deepEqual(await idsIn('?group=delivered'), [])
  assert.deepEqual(await idsIn('?group=new&page=2'), [])
  assert.deepEqual((await call('GET', '/admin/orders/summary')).body.pending, { count: 2, latestId: third.id })
  for (const query of ['?group=x', '?page=0', '?page=x', '?page=1.5']) {
    await refuses(call('GET', `/admin/orders${query}`), 400, { error: 'invalid_request' })
  }
})

test('every order route needs an admin', async () => {
  const { id } = await placeOrder()
  const routes = [
    ['GET', ''], ['GET', '/summary'], ['GET', `/${id}`], ['POST', `/${id}/status`], ['PUT', `/${id}/weights`],
    ['POST', `/${id}/paid`], ['POST', `/${id}/cancel`],
  ] as const
  for (const [method, path] of routes) {
    await refuses(call(method, `/admin/orders${path}`, {}, null), 401, { error: 'unauthenticated' })
    await refuses(call(method, `/admin/orders${path}`, {}, 'customer'), 403, { error: 'forbidden' })
  }
})
