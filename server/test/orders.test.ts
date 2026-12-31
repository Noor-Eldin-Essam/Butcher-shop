import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { before, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { createSession } = await import('../src/repositories/sessions.ts')
const { getLineTotal } = await import('../src/services/pricing.ts')
const url = await startServer(app)

type Order = { id: number; address: unknown; status: string; total: number; deliveryFee: number; items: { lineTotal: number; pricePerKg: number }[] }
type Body = { error?: string; isNew?: boolean; productIds?: number[]; total?: number; order: Order; addresses: { street: string }[]; settings: Record<string, unknown> }
type Answer = { status: number; body: Body }

const people = ['admin', 'mona', 'omar'] as const
type Person = (typeof people)[number]
const cookieOf = (person: Person) => `session=${person}-token`

async function call(method: string, path: string, body?: unknown, who?: Person): Promise<Answer> {
  const response = await fetch(`${url}/api${path}`, {
    method,
    headers: { ...(who && { cookie: cookieOf(who) }), ...(body !== undefined && { 'content-type': 'application/json' }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  })
  return { status: response.status, body: (await response.json()) as Body }
}

const openShop = {
  acceptingOrders: true,
  deliveryFee: 5000,
  deliveryAreaAr: 'المعادي',
  deliveryAreaEn: 'Maadi',
  contactPhone: '01000000000',
  instapayAccount: null as string | null,
  instapayName: null,
  walletNumber: null as string | null,
  walletName: null,
}
const closedShop = { ...openShop, acceptingOrders: false, deliveryFee: null, contactPhone: null }

const address = { area: 'المعادي', street: 'شارع 9', building: '12', floor: '3', apartment: '7', landmark: null }

/** Angus mince at 400 a kilo, and Angus steak at 700. */
const products = { mince: 0, steak: 0 }

const makeOrder = (changes: Record<string, unknown> = {}) => ({
  requestId: randomUUID(),
  items: [{ productId: products.mince, grams: 1250 }],
  contactName: 'منى سعيد',
  contactPhone: '01012345678',
  address,
  notes: null,
  paymentMethod: 'cash',
  expectedTotal: 55000,
  ...changes,
})
const order = (changes: Record<string, unknown> = {}, who: Person = 'mona') => call('POST', '/store/orders', makeOrder(changes), who)
const stockOf = async (id: number) => (await prisma.product.findUniqueOrThrow({ where: { id } })).stockGrams

async function refuses(answer: Promise<Answer>, status: number, body: Record<string, unknown>) {
  const { status: actual, body: actualBody } = await answer
  assert.deepEqual({ status: actual, body: actualBody }, { status, body })
}

/** Nothing was ordered and nothing left the stock. */
async function assertNothingHappened() {
  assert.equal(await prisma.order.count(), 0)
  assert.equal(await prisma.stockMovement.count(), 0)
  assert.deepEqual([await stockOf(products.mince), await stockOf(products.steak)], [5000, 1000])
}

before(async () => {
  for (const name of people) {
    const role = name === 'admin' ? 'admin' : 'customer'
    const user = await prisma.user.create({ data: { name, email: `${name}@example.com`, passwordHash: 'x', role } })
    const tokenHash = createHash('sha256').update(`${name}-token`).digest('hex')
    await createSession({ tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 600_000) })
  }
})

test('a new shop is closed, and refuses orders', async () => {
  const { body } = await call('GET', '/store/settings')
  assert.deepEqual(body.settings, {
    acceptingOrders: false,
    deliveryFee: null,
    deliveryAreaAr: null,
    deliveryAreaEn: null,
    contactPhone: null,
    canResetPassword: false,
    paymentMethods: ['cash'],
  })
  await refuses(order({ items: [{ productId: 1, grams: 250 }] }), 409, { error: 'orders_closed' })
})

// The tests above need the settings as the migration left them, so the shop opens only for the ones below
const inOpenShop = (name: string, run: () => Promise<void>) => {
  void test(name, async () => {
    await prisma.stockMovement.deleteMany()
    await prisma.order.deleteMany()
    await prisma.savedAddress.deleteMany()
    await prisma.product.deleteMany()
    await prisma.category.deleteMany()
    await prisma.variant.deleteMany()
    await prisma.shopSettings.update({ where: { id: 1 }, data: openShop })
    const category = await prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } })
    const add = async (slug: string, pricePerKg: number, stockGrams: number) => {
      const variant = await prisma.variant.create({ data: { slug, nameAr: slug, nameEn: slug } })
      const product = { categoryId: category.id, variantId: variant.id, pricePerKg, stockGrams }
      return (await prisma.product.create({ data: product })).id
    }
    products.mince = await add('mince', 40000, 5000)
    products.steak = await add('steak', 70000, 1000)
    await run()
  })
}

inOpenShop('an order takes its weight from the stock, with a movement that points to it', async () => {
  const { status, body } = await order()
  assert.equal(status, 201)
  assert.deepEqual(
    { status: body.order.status, total: body.order.total, deliveryFee: body.order.deliveryFee, line: body.order.items[0]?.lineTotal },
    { status: 'pending', total: 55000, deliveryFee: 5000, line: 50000 },
  )
  assert.equal(await stockOf(products.mince), 3750)
  const movements = await prisma.stockMovement.findMany()
  assert.deepEqual(
    movements.map(({ orderId, productId, changeGrams, reason }) => ({ orderId, productId, changeGrams, reason })),
    [{ orderId: body.order.id, productId: products.mince, changeGrams: -1250, reason: 'sale' }],
  )
})

inOpenShop('an order stays as it was when the product and the settings change', async () => {
  const { body } = await order()
  const read = async () => (await call('GET', `/store/orders/${body.order.id}`, undefined, 'mona')).body.order
  const asOrdered = await read()
  assert.equal(asOrdered.total, 55000)
  await prisma.product.update({ where: { id: products.mince }, data: { pricePerKg: 99900 } })
  await prisma.category.updateMany({ data: { nameAr: 'اسم جديد' } })
  await prisma.shopSettings.update({ where: { id: 1 }, data: { deliveryFee: 9900 } })
  assert.deepEqual(await read(), asOrdered)
})

inOpenShop('the price is always ours, whatever the request says', async () => {
  await refuses(order({ expectedTotal: 100 }), 409, { error: 'price_changed', total: 55000 })
  await assertNothingHappened()

  const items = [{ productId: products.mince, grams: 1250, pricePerKg: 1, lineTotal: 1 }]
  const { body } = await order({ items, total: 1, deliveryFee: 0, status: 'delivered' })
  assert.deepEqual([body.order.total, body.order.items[0]?.pricePerKg, body.order.status], [55000, 40000, 'pending'])
})

inOpenShop('of 20 customers after the last kilo at once, one gets it', async () => {
  const last = { items: [{ productId: products.steak, grams: 1000 }], expectedTotal: 75000 }
  const buyers = await Promise.all(
    Array.from({ length: 20 }, async (_, index) => {
      const user = await prisma.user.create({ data: { name: 'Buyer', email: `buyer${index}@example.com`, passwordHash: 'x' } })
      const tokenHash = createHash('sha256').update(`buyer${index}-token`).digest('hex')
      await createSession({ tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 60_000) })
      return `session=buyer${index}-token`
    }),
  )
  const statuses = await Promise.all(
    buyers.map(async (cookie) => {
      const headers = { cookie, 'content-type': 'application/json' }
      return (await fetch(`${url}/api/store/orders`, { method: 'POST', headers, body: JSON.stringify(makeOrder(last)) })).status
    }),
  )
  assert.deepEqual(statuses.toSorted((a, b) => a - b), [201, ...Array.from({ length: 19 }, () => 409)])
  assert.equal(await stockOf(products.steak), 0)
  assert.equal(await prisma.order.count(), 1)
})

inOpenShop('orders for the same products in a different order do not block each other', async () => {
  const [mince, steak] = [{ productId: products.mince, grams: 250 }, { productId: products.steak, grams: 250 }]
  const both = { expectedTotal: 10000 + 17500 + 5000 }
  const answers = await Promise.all([
    order({ ...both, items: [mince, steak] }, 'mona'),
    order({ ...both, items: [steak, mince] }, 'omar'),
    order({ ...both, items: [mince, steak] }, 'admin'),
  ])
  assert.deepEqual(answers.map(({ status }) => status), [201, 201, 201])
  assert.deepEqual([await stockOf(products.mince), await stockOf(products.steak)], [4250, 250])
})

inOpenShop('when one product is short, nothing is taken, and the answer does not say how much is left', async () => {
  const items = [{ productId: products.mince, grams: 1000 }, { productId: products.steak, grams: 1250 }]
  await refuses(order({ items }), 409, { error: 'insufficient_stock', productIds: [products.steak] })
  await assertNothingHappened()
})

inOpenShop('the same request twice at once makes one order', async () => {
  const requestId = randomUUID()
  const answers = await Promise.all([order({ requestId }), order({ requestId }), order({ requestId })])
  assert.deepEqual(answers.map(({ status }) => status).toSorted((a, b) => a - b), [200, 200, 201])
  assert.deepEqual(answers[1]?.body.order, answers[0]?.body.order)
  assert.deepEqual(answers[2]?.body.order, answers[0]?.body.order)
  assert.equal(await prisma.order.count(), 1)
  assert.equal(await stockOf(products.mince), 3750)

  // The first answer may be lost. The customer is told that what they changed since then is not in the order
  const { status, body } = await order({ requestId, address: { ...address, street: 'شارع 10' } })
  assert.deepEqual([status, body.isNew, body.order], [200, false, answers[0]?.body.order])

  // Another customer's request id is their own
  assert.notEqual((await order({ requestId }, 'omar')).body.order.id, answers[0]?.body.order.id)
})

inOpenShop('hidden and unknown products cannot be ordered', async () => {
  const hide: [string, () => Promise<unknown>][] = [
    ['product', () => prisma.product.update({ where: { id: products.mince }, data: { isActive: false } })],
    ['category', () => prisma.category.updateMany({ data: { isActive: false } })],
    ['variant', () => prisma.variant.updateMany({ where: { slug: 'mince' }, data: { isActive: false } })],
  ]
  for (const [what, run] of hide) {
    await run()
    const { status, body } = await order()
    assert.deepEqual([status, body.error, body.productIds], [409, 'product_unavailable', [products.mince]], what)
    await prisma.product.updateMany({ data: { isActive: true } })
    await prisma.category.updateMany({ data: { isActive: true } })
    await prisma.variant.updateMany({ data: { isActive: true } })
  }
  await refuses(order({ items: [{ productId: 999999, grams: 250 }] }), 409, { error: 'product_unavailable', productIds: [999999] })
  await assertNothingHappened()
})

inOpenShop('weights, items and details that are not allowed are refused', async () => {
  const item = (grams: unknown) => ({ items: [{ productId: products.mince, grams }] })
  for (const grams of [100, 300, 0, -250, 51_000, 250.5]) {
    await refuses(order(item(grams)), 400, { error: 'invalid_weight' })
  }
  await refuses(order({ items: [] }), 400, { error: 'empty_order' })
  const tooMany = Array.from({ length: 21 }, (_, index) => ({ productId: index + 1, grams: 250 }))
  await refuses(order({ items: tooMany }), 400, { error: 'too_many_items' })
  await refuses(order({ contactName: '  ' }), 400, { error: 'invalid_name' })
  await refuses(order({ contactPhone: '0101234567' }), 400, { error: 'invalid_phone' })
  for (const part of ['area', 'street', 'building']) {
    await refuses(order({ address: { ...address, [part]: '  ' } }), 400, { error: 'invalid_address' })
  }
  await refuses(order({ address: { ...address, street: 'شارع\u0007 9' } }), 400, { error: 'invalid_address' })

  const twice = [{ productId: products.mince, grams: 250 }, { productId: products.mince, grams: 250 }]
  const badShapes = [item('250'), { items: twice }, { items: null }, { requestId: 'x' }, { paymentMethod: 'card' }, { address: 'x' }, { address: { ...address, street: 'x'.repeat(301) } }]
  for (const shape of badShapes) await refuses(order(shape), 400, { error: 'invalid_request' })
  await assertNothingHappened()
})

inOpenShop('the address is kept in parts, and a villa has no floor or flat', async () => {
  const villa = { area: ' المعادي ', street: 'شارع  9', building: 'فيلا 4', floor: '', landmark: 'جنب الصيدلية' }
  const { status, body } = await order({ address: villa })
  assert.equal(status, 201)
  const saved = { area: 'المعادي', street: 'شارع 9', building: 'فيلا 4', floor: null, apartment: null, landmark: 'جنب الصيدلية' }
  assert.deepEqual(body.order.address, saved)
})

inOpenShop('an address is saved with its order, once, for its own customer', async () => {
  const saved = async (who?: Person) => (await call('GET', '/store/addresses', undefined, who)).body.addresses
  const streetsOf = async (who: Person) => (await saved(who)).map(({ street }) => street)
  const orderTo = async (street: string) => {
    const items = [{ productId: products.mince, grams: 250 }]
    const { status } = await order({ items, expectedTotal: 15000, address: { ...address, street } })
    await prisma.order.updateMany({ data: { status: 'delivered' } })
    return status
  }
  assert.deepEqual(await streetsOf('mona'), [])
  for (const street of ['شارع 1', 'شارع 2', 'شارع  1']) assert.equal(await orderTo(street), 201)
  assert.deepEqual(await streetsOf('mona'), ['شارع 1', 'شارع 2'])

  await refuses(order({ address: { ...address, street: 'شارع 9' }, expectedTotal: 1 }), 409, { error: 'price_changed', total: 55000 })
  for (const street of ['شارع 3', 'شارع 4', 'شارع 5', 'شارع 6']) await orderTo(street)
  assert.deepEqual(await streetsOf('mona'), ['شارع 6', 'شارع 5', 'شارع 4', 'شارع 3', 'شارع 1'])
  assert.deepEqual(await streetsOf('omar'), [])
  assert.equal((await call('GET', '/store/addresses')).status, 401)
})

inOpenShop('ordering and cancelling again and again has a limit', async () => {
  const orderAndCancel = async () => {
    const { status } = await order({ items: [{ productId: products.mince, grams: 250 }], expectedTotal: 15000 })
    await prisma.order.updateMany({ data: { status: 'cancelled' } })
    return status
  }
  for (let count = 0; count < 10; count++) assert.equal(await orderAndCancel(), 201)
  assert.equal(await orderAndCancel(), 429)
  await prisma.order.updateMany({ data: { createdAt: new Date(Date.now() - 61 * 60 * 1000) } })
  assert.equal(await orderAndCancel(), 201)
})

inOpenShop('two orders at the same moment save the same address once', async () => {
  const answers = await Promise.all([order(), order(), order()])
  assert.deepEqual(answers.map(({ status }) => status), [201, 201, 201])
  assert.equal((await call('GET', '/store/addresses', undefined, 'mona')).body.addresses.length, 1)
})

inOpenShop('ordering needs an account, and an order is shown only to who made it', async () => {
  await refuses(call('POST', '/store/orders', makeOrder()), 401, { error: 'unauthenticated' })
  const { body } = await order()
  const path = `/store/orders/${body.order.id}`
  await refuses(call('GET', path), 401, { error: 'unauthenticated' })
  await refuses(call('GET', path, undefined, 'omar'), 404, { error: 'not_found' })
  await refuses(call('GET', path, undefined, 'admin'), 404, { error: 'not_found' })
  await refuses(call('GET', '/store/orders/abc', undefined, 'mona'), 404, { error: 'not_found' })
  assert.equal((await call('GET', path, undefined, 'mona')).status, 200)
})

inOpenShop('a customer can have three pending orders, even when sending four at once', async () => {
  const small = { items: [{ productId: products.mince, grams: 250 }], expectedTotal: 15000 }
  const answers = await Promise.all([order(small), order(small), order(small), order(small)])
  assert.deepEqual(answers.map(({ status }) => status).toSorted((a, b) => a - b), [201, 201, 201, 409])
  await refuses(order(small), 409, { error: 'too_many_pending' })
  assert.equal((await order(small, 'omar')).status, 201)

  await prisma.order.updateMany({ data: { status: 'confirmed' } })
  assert.equal((await order(small)).status, 201)
})

inOpenShop('a closed shop refuses orders, and transfer needs somewhere to send the money', async () => {
  await refuses(order({ paymentMethod: 'instapay' }), 409, { error: 'payment_unavailable' })
  await prisma.shopSettings.update({ where: { id: 1 }, data: { instapayAccount: 'shop@instapay' } })
  assert.equal((await order({ paymentMethod: 'instapay' })).status, 201)
  // Each kind of transfer has its own account
  await refuses(order({ paymentMethod: 'wallet' }), 409, { error: 'payment_unavailable' })
  await refuses(order({ paymentMethod: 'transfer' }), 400, { error: 'invalid_request' })

  await prisma.shopSettings.update({ where: { id: 1 }, data: { acceptingOrders: false } })
  await refuses(order(), 409, { error: 'orders_closed' })
})

inOpenShop('only the admin sees and changes the settings', async () => {
  for (const [who, status, error] of [[undefined, 401, 'unauthenticated'], ['mona', 403, 'forbidden']] as const) {
    await refuses(call('GET', '/admin/settings', undefined, who), status, { error })
    await refuses(call('PUT', '/admin/settings', openShop, who), status, { error })
  }
  const saved = { ...openShop, deliveryFee: 0, contactPhone: '02 2345-6789', instapayAccount: 'shop@instapay' }
  const { status, body } = await call('PUT', '/admin/settings', saved, 'admin')
  assert.deepEqual([status, body.settings], [200, { ...saved, contactPhone: '0223456789' }])
  assert.deepEqual((await call('GET', '/admin/settings', undefined, 'admin')).body, body)

  // The store learns that transfer is possible, but not where to
  const store = JSON.stringify((await call('GET', '/store/settings')).body)
  assert.match(store, /"paymentMethods":\["cash","instapay"\]/)
  assert.doesNotMatch(store, /shop@instapay/)
})

inOpenShop('the shop cannot open without a delivery fee and a phone number', async () => {
  const save = (changes: Record<string, unknown>) => call('PUT', '/admin/settings', { ...openShop, ...changes }, 'admin')
  await refuses(save({ deliveryFee: null }), 409, { error: 'settings_incomplete' })
  await refuses(save({ contactPhone: ' ' }), 409, { error: 'settings_incomplete' })
  await refuses(save({ contactPhone: '123' }), 400, { error: 'invalid_phone' })
  await refuses(save({ walletNumber: '0223456789' }), 400, { error: 'invalid_wallet_number' })
  for (const deliveryFee of [-1, 0.5, 100_001]) await refuses(save({ deliveryFee }), 400, { error: 'invalid_price' })
  await refuses(save({ acceptingOrders: 'yes' }), 400, { error: 'invalid_request' })
  await refuses(save({ instapayName: undefined }), 400, { error: 'invalid_request' })
  assert.equal((await save({ ...closedShop })).status, 200)

  // The database refuses it too, and a second row
  await assert.rejects(prisma.shopSettings.update({ where: { id: 1 }, data: { acceptingOrders: true } }))
  await assert.rejects(prisma.shopSettings.create({ data: { id: 2 } }))
})

test('a line is rounded to the nearest piaster', () => {
  assert.equal(getLineTotal(40000, 1250), 50000)
  assert.equal(getLineTotal(33333, 250), 8333)
  assert.equal(getLineTotal(33335, 250), 8334)
})
