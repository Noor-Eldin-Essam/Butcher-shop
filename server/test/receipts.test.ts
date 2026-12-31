import assert from 'node:assert/strict'
import { createHash, randomUUID } from 'node:crypto'
import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, before, beforeEach, test } from 'node:test'
import sharp from 'sharp'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

const uploads = await mkdtemp(join(tmpdir(), 'uploads-'))
process.env.UPLOADS_DIR = uploads
after(() => rm(uploads, { recursive: true }))

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { createSession } = await import('../src/repositories/sessions.ts')
const url = await startServer(app)

type Person = 'admin' | 'mona' | 'omar'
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
  const data = { categoryId: category.id, variantId: variant.id, pricePerKg: 40000, stockGrams: 5000 }
  productId = (await prisma.product.create({ data })).id
})

beforeEach(async () => {
  await prisma.stockMovement.deleteMany()
  await prisma.order.deleteMany()
  await rm(join(uploads, 'receipts'), { recursive: true, force: true })
})

type Changes = { status?: 'preparing' | 'cancelled'; paymentMethod?: 'cash' | 'instapay' | 'wallet'; paidAt?: Date; actualGrams?: number | null }

/** An order of Mona's that waits for its transfer, unless the changes say something else. */
async function addOrder({ actualGrams = 1250, ...changes }: Changes = {}): Promise<number> {
  const names = { categoryNameAr: 'أنجوس', categoryNameEn: 'Angus', variantNameAr: 'مفروم', variantNameEn: 'Mince' }
  const order = await prisma.order.create({
    data: {
      userId: users.mona, requestId: randomUUID(), contactName: 'منى', contactPhone: '01012345678', street: '12 شارع 9',
      status: 'preparing', paymentMethod: 'instapay', deliveryFee: 5000, total: 55000, ...changes,
      items: { create: { ...names, productId, pricePerKg: 40000, requestedGrams: 1250, actualGrams, lineTotal: 50000 } },
    },
  })
  return order.id
}

const picture = (width: number, height: number) =>
  sharp({ create: { width, height, channels: 3, background: '#a3123a' } }).png().toBuffer()
const headers = (who: Person | null) => ({ ...(who && { cookie: `session=${who}-token` }) })

async function send(id: number, file: Buffer | string, who: Person | null = 'mona', type = 'image/png') {
  const response = await fetch(`${url}/api/store/orders/${id}/receipt`, {
    method: 'PUT',
    headers: { ...headers(who), 'content-type': type },
    body: typeof file === 'string' ? file : new Uint8Array(file),
  })
  const body = (await response.json()) as { error?: string; order?: { receiptAt: string | null } }
  return { status: response.status, error: body.error, receiptAt: body.order?.receiptAt }
}
const see = (path: string, who: Person | null) => fetch(`${url}/api${path}`, { headers: headers(who) })
const files = () => readdir(join(uploads, 'receipts')).catch(() => [])

async function getSummary() {
  const { receipts } = (await (await see('/admin/orders/summary', 'admin')).json()) as { receipts: { count: number; latestAt: string | null } }
  return receipts
}

test('the customer and the admin see the receipt, and nobody else does', async () => {
  const id = await addOrder()
  assert.equal((await see(`/store/orders/${id}/receipt`, 'mona')).status, 404)
  const { status, receiptAt } = await send(id, await picture(1080, 2400))
  assert.equal(status, 200)
  assert.ok(receiptAt)

  for (const [path, who] of [[`/store/orders/${id}/receipt`, 'mona'], [`/admin/orders/${id}/receipt`, 'admin']] as const) {
    const response = await see(path, who)
    assert.equal(response.headers.get('cache-control'), 'private, no-store')
    const { format, height } = await sharp(await response.arrayBuffer()).metadata()
    assert.deepEqual([response.status, format, height], [200, 'webp', 2000])
  }
  const refused = [[`/store/orders/${id}/receipt`, 'omar', 404], [`/store/orders/${id}/receipt`, null, 401], [`/admin/orders/${id}/receipt`, 'mona', 403], [`/admin/orders/${id}/receipt`, null, 401]] as const
  for (const [path, who, expected] of refused) assert.equal((await see(path, who)).status, expected, `${path} ${who}`)
  // Not with the product images, which are open to everybody
  const [file] = await files()
  for (const path of [`/images/${file}`, `/images/receipts%2F${file}`]) assert.equal((await see(path, null)).status, 404)
})

test('a new receipt takes the place of the old one, and its file goes', async () => {
  const id = await addOrder()
  await send(id, await picture(10, 10))
  const [first] = await files()
  await send(id, await picture(20, 10))
  const [second, ...others] = await files()
  assert.notEqual(second, first)
  assert.deepEqual(others, [])

  await Promise.all([send(id, await picture(30, 10)), send(id, await picture(40, 10))])
  assert.equal((await files()).length, 1)
})

test('what is not a picture is refused, and the old receipt stays', async () => {
  const id = await addOrder()
  await send(id, await picture(10, 10))
  const before = await files()
  assert.deepEqual(await send(id, Buffer.from('%PDF-1.7')), { status: 422, error: 'invalid_image', receiptAt: undefined })
  assert.equal((await send(id, '{}', 'mona', 'application/json')).status, 400)
  assert.deepEqual(await files(), before)
})

test('a receipt is taken only while the shop waits for the transfer', async () => {
  const file = await picture(10, 10)
  const cases: [Changes, string][] = [
    [{ actualGrams: null }, 'weights_missing'],
    [{ paymentMethod: 'cash' }, 'order_changed'],
    [{ status: 'cancelled' }, 'order_changed'],
    [{ paidAt: new Date() }, 'order_changed'],
  ]
  for (const [changes, error] of cases) {
    const answer = await send(await addOrder(changes), file)
    assert.deepEqual([answer.status, answer.error], [409, error])
  }
  assert.equal((await send(await addOrder(), file, 'omar')).status, 404)
  assert.equal((await send(await addOrder(), file, null)).status, 401)
  assert.deepEqual(await files(), [])
})

test('the admin is told about receipts until the transfer is marked, or the order is cancelled', async () => {
  const [first, second] = [await addOrder(), await addOrder({ paymentMethod: 'wallet' })]
  assert.deepEqual(await getSummary(), { count: 0, latestAt: null })
  const file = await picture(10, 10)
  await send(first, file)
  const { receiptAt } = await send(second, file)
  assert.deepEqual(await getSummary(), { count: 2, latestAt: receiptAt })
  const { orders } = (await (await see('/admin/orders?group=receipts', 'admin')).json()) as { orders: { id: number }[] }
  assert.deepEqual(orders.map(({ id }) => id), [second, first])

  for (const action of [`${first}/paid`, `${second}/cancel`]) {
    const options = { method: 'POST', headers: { ...headers('admin'), 'content-type': 'application/json' }, body: '{}' }
    assert.equal((await fetch(`${url}/api/admin/orders/${action}`, options)).status, 200)
  }
  assert.equal((await getSummary()).count, 0)
})

test('a flood of pictures from one account is stopped, and others are not', async () => {
  const [id, file] = [await addOrder(), await picture(10, 10)]
  const answers = await Promise.all(Array.from({ length: 30 }, () => send(id, file, 'omar')))
  assert.ok(answers.filter(({ status }) => status === 429).length >= 10)
  assert.equal((await send(id, file)).status, 200)
})
