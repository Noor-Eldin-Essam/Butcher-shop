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

type Order = {
  id: number
  status: string
  total: number
  paidAt: string | null
  transfer: { account: string; name: string | null } | null
  items: { id: number; requestedGrams: number; actualGrams: number | null; lineTotal: number }[]
}
type Body = { error?: string; order: Order; orders: Order[]; hasMore: boolean }
type Person = 'admin' | 'mona' | 'omar'

async function call(method: string, path: string, body: unknown = {}, who: Person | null = 'mona') {
  const response = await fetch(`${url}/api${path}`, {
    method,
    headers: { ...(who && { cookie: `session=${who}-token` }), 'content-type': 'application/json' },
    ...(method !== 'GET' && { body: JSON.stringify(body) }),
  })
  return { status: response.status, body: (await response.json()) as Body }
}

const STOCK = 5000
const users = { admin: 0, mona: 0, omar: 0 }
let productId = 0

before(async () => {
  for (const name of ['admin', 'mona', 'omar'] as const) {
    const role = name === 'admin' ? 'admin' : 'customer'
    users[name] = (await prisma.user.create({ data: { name, email: `${name}@example.com`, passwordHash: 'x', role } })).id
    const tokenHash = createHash('sha256').update(`${name}-token`).digest('hex')
    await createSession({ tokenHash, userId: users[name], expiresAt: new Date(Date.now() + 600_000) })
  }
  const category = await prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } })
  const variant = await prisma.variant.create({ data: { slug: 'mince', nameAr: 'مفروم', nameEn: 'Mince' } })
  const data = { categoryId: category.id, variantId: variant.id, pricePerKg: 40000 }
  productId = (await prisma.product.create({ data })).id
})

beforeEach(async () => {
  await prisma.stockMovement.deleteMany()
  await prisma.order.deleteMany()
  await prisma.product.updateMany({ data: { stockGrams: STOCK } })
  await prisma.shopSettings.update({
    where: { id: 1 },
    data: { acceptingOrders: true, deliveryFee: 5000, contactPhone: '01000000000', instapayAccount: 'shop@instapay', instapayName: 'كيلو وربع', walletNumber: '01011112222', walletName: null },
  })
})

async function placeOrder(paymentMethod = 'cash'): Promise<Order> {
  const { status, body } = await call('POST', '/store/orders', {
    requestId: randomUUID(),
    items: [{ productId, grams: 1250 }],
    contactName: 'منى',
    contactPhone: '01012345678',
    address: { area: 'المعادي', street: 'شارع 9', building: '12' },
    paymentMethod,
    expectedTotal: 55000,
  })
  assert.equal(status, 201)
  return body.order
}
const read = async (id: number) => (await call('GET', `/store/orders/${id}`)).body.order
const cancel = (id: number, who: Person | null = 'mona') => call('POST', `/store/orders/${id}/cancel`, {}, who)
const move = (id: number, from: string, to: string) => call('POST', `/admin/orders/${id}/status`, { from, to }, 'admin')
const stock = async () => (await prisma.product.findUniqueOrThrow({ where: { id: productId } })).stockGrams

test('customers see only their own orders, newest first', async () => {
  const [first, second] = [await placeOrder(), await placeOrder()]
  const { body } = await call('GET', '/store/orders')
  assert.deepEqual([body.orders.map(({ id }) => id), body.hasMore], [[second.id, first.id], false])
  assert.deepEqual((await call('GET', '/store/orders', {}, 'omar')).body, { orders: [], hasMore: false })
  assert.equal((await call('GET', '/store/orders?page=x')).status, 400)
  assert.equal((await call('GET', '/store/orders', {}, null)).status, 401)
})

test('a long list comes in pages', async () => {
  const order = { userId: users.mona, contactName: 'منى', contactPhone: '01012345678', street: 'x', deliveryFee: 0, total: 0 }
  await prisma.order.createMany({
    data: Array.from({ length: 31 }, () => ({ ...order, paymentMethod: 'cash' as const, requestId: randomUUID() })),
  })
  const pages = [await call('GET', '/store/orders'), await call('GET', '/store/orders?page=2')]
  assert.deepEqual(pages.map(({ body }) => [body.orders.length, body.hasMore]), [[30, true], [1, false]])
})

test('an order of somebody else is not there, to see or to cancel', async () => {
  const { id } = await placeOrder()
  for (const answer of [await call('GET', `/store/orders/${id}`, {}, 'omar'), await cancel(id, 'omar'), await cancel(999999)]) {
    assert.deepEqual([answer.status, answer.body.error], [404, 'not_found'])
  }
  assert.equal((await cancel(id, null)).status, 401)
  assert.equal((await read(id)).status, 'pending')
})

test('a customer cancels until the shop confirms, and the stock comes back once', async () => {
  const { id } = await placeOrder()
  assert.equal(await stock(), STOCK - 1250)
  const answers = await Promise.all([cancel(id), cancel(id)])
  assert.deepEqual(answers.map(({ status }) => status).toSorted((a, b) => a - b), [200, 409])
  assert.equal(await stock(), STOCK)

  const confirmed = await placeOrder()
  await move(confirmed.id, 'pending', 'confirmed')
  assert.deepEqual([(await cancel(confirmed.id)).body.error, await stock()], ['order_changed', STOCK - 1250])
})

test('when the customer cancels while the shop confirms, only one of them succeeds', async () => {
  for (let round = 0; round < 5; round += 1) {
    const { id } = await placeOrder()
    const [cancelled, confirmed] = await Promise.all([cancel(id), move(id, 'pending', 'confirmed')])
    assert.deepEqual([cancelled.status, confirmed.status].toSorted((a, b) => a - b), [200, 409])
    assert.equal((await read(id)).status, cancelled.status === 200 ? 'cancelled' : 'confirmed')
    // Leaves nothing pending or taken for the next round
    if (confirmed.status === 200) await call('POST', `/admin/orders/${id}/cancel`, {}, 'admin')
    assert.equal(await stock(), STOCK)
  }
})

test('where to transfer is shown from the weighing until the money arrives', async () => {
  const order = await placeOrder('instapay')
  const weigh = () => call('PUT', `/admin/orders/${order.id}/weights`, { weights: [{ itemId: order.items[0]?.id, grams: 1300 }], isConfirmed: false }, 'admin')
  await move(order.id, 'pending', 'confirmed')
  await move(order.id, 'confirmed', 'preparing')
  assert.equal((await read(order.id)).transfer, null)

  await weigh()
  const weighed = await read(order.id)
  assert.deepEqual(weighed.transfer, { account: 'shop@instapay', name: 'كيلو وربع' })
  assert.deepEqual([weighed.items[0]?.requestedGrams, weighed.items[0]?.actualGrams, weighed.total], [1250, 1300, 57000])

  await call('POST', `/admin/orders/${order.id}/paid`, {}, 'admin')
  const paid = await read(order.id)
  assert.equal(paid.transfer, null)
  assert.notEqual(paid.paidAt, null)
})

test('a cash or cancelled order never shows where to transfer', async () => {
  for (const paymentMethod of ['cash', 'wallet']) {
    const order = await placeOrder(paymentMethod)
    await move(order.id, 'pending', 'confirmed')
    await move(order.id, 'confirmed', 'preparing')
    await call('PUT', `/admin/orders/${order.id}/weights`, { weights: [{ itemId: order.items[0]?.id, grams: 1250 }], isConfirmed: false }, 'admin')
    if (paymentMethod === 'wallet') await call('POST', `/admin/orders/${order.id}/cancel`, {}, 'admin')
    assert.equal((await read(order.id)).transfer, null)
  }
})
