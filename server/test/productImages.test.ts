import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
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

const cookies = { admin: 'session=admin-token', customer: 'session=customer-token', nobody: '' }
type Who = keyof typeof cookies
let productId: number

before(async () => {
  for (const role of ['admin', 'customer'] as const) {
    const user = await prisma.user.create({
      data: { name: `The ${role}`, email: `${role}@example.com`, passwordHash: 'x', role },
    })
    const tokenHash = createHash('sha256').update(`${role}-token`).digest('hex')
    await createSession({ tokenHash, userId: user.id, expiresAt: new Date(Date.now() + 60_000) })
  }
  const category = await prisma.category.create({ data: { slug: 'angus', nameAr: 'أنجوس', nameEn: 'Angus' } })
  const variant = await prisma.variant.create({ data: { slug: 'steak', nameAr: 'ستيك', nameEn: 'Steak' } })
  const product = await prisma.product.create({
    data: { categoryId: category.id, variantId: variant.id, pricePerKg: 40000 },
  })
  productId = product.id
})

beforeEach(async () => {
  await prisma.product.updateMany({ data: { imageUrl: null } })
  for (const file of await readdir(uploads)) await rm(join(uploads, file))
})

async function send(method: 'PUT' | 'DELETE', body: Buffer | string, type: string, { who = 'admin' as Who, id = productId } = {}) {
  const response = await fetch(`${url}/api/admin/products/${id}/image`, {
    method,
    headers: { cookie: cookies[who], 'content-type': type },
    body: typeof body === 'string' ? body : new Uint8Array(body),
  })
  const answer = (await response.json()) as { error?: string; product?: { imageUrl: string | null } }
  return { status: response.status, error: answer.error, imageUrl: answer.product?.imageUrl }
}
const upload = (file: Buffer, type = 'image/jpeg', options = {}) => send('PUT', file, type, options)
const remove = (options = {}) => send('DELETE', '{}', 'application/json', options)

async function uploadGoodImage(): Promise<string> {
  const { status, imageUrl } = await upload(await picture(40, 30).jpeg().toBuffer())
  assert.equal(status, 200)
  assert.ok(imageUrl)
  return imageUrl
}

const picture = (width: number, height: number, background = 'red') =>
  sharp({ create: { width, height, channels: 3, background } })

test('turns a phone picture the right way up, makes it smaller, and drops where it was taken', async () => {
  // Stored on its side, with a red left half: the camera says to turn it a quarter to the right, so red goes to the top
  const blueHalf = await picture(1000, 1500, 'blue').png().toBuffer()
  const photo = await picture(2000, 1500)
    .composite([{ input: blueHalf, left: 1000, top: 0 }])
    .withExif({ IFD0: { Make: 'Phone' }, IFD3: { GPSLatitude: '30/1 2/1 0/1', GPSLatitudeRef: 'N' } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toBuffer()
  assert.ok((await sharp(photo).metadata()).exif, 'the photo has details to drop')

  const { imageUrl } = await upload(photo)
  const response = await fetch(url + imageUrl)
  assert.equal(response.headers.get('content-type'), 'image/webp')
  assert.match(response.headers.get('cache-control') ?? '', /immutable/)
  const image = Buffer.from(await response.arrayBuffer())
  const { format, width, height, exif, orientation, xmp, iptc } = await sharp(image).metadata()
  assert.deepEqual({ format, width, height }, { format: 'webp', width: 900, height: 1200 })
  assert.deepEqual([exif, orientation, xmp, iptc], [undefined, undefined, undefined, undefined])

  const top = await sharp(image).extract({ left: 400, top: 100, width: 1, height: 1 }).raw().toBuffer()
  assert.ok((top[0] ?? 0) > 200 && (top[2] ?? 255) < 50, 'red is at the top')
})

test('does not make a small picture larger, and takes PNG and WebP too', async () => {
  for (const format of ['png', 'webp'] as const) {
    const { status, imageUrl } = await upload(await picture(40, 30).toFormat(format).toBuffer(), `image/${format}`)
    assert.equal(status, 200)
    const image = Buffer.from(await (await fetch(url + imageUrl)).arrayBuffer())
    assert.equal((await sharp(image).metadata()).width, 40)
  }
})

test('shows the image in the admin and in the store', async () => {
  const imageUrl = await uploadGoodImage()
  const catalog = (await (await fetch(`${url}/api/store/catalog`)).json()) as { products: { imageUrl: string }[] }
  assert.equal(catalog.products[0]?.imageUrl, imageUrl)
  const headers = { cookie: cookies.admin }
  const admin = (await (await fetch(`${url}/api/admin/products`, { headers })).json()) as typeof catalog
  assert.equal(admin.products[0]?.imageUrl, imageUrl)
})

test('refuses what is not a picture, whatever it is called, and keeps the old one', async () => {
  const imageUrl = await uploadGoodImage()
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>')
  const cut = (await picture(400, 300).jpeg().toBuffer()).subarray(0, 500)
  const files: [Buffer, string][] = [
    [Buffer.from('not a picture'), 'image/jpeg'],
    [svg, 'image/svg+xml'],
    [svg, 'image/jpeg'],
    [await picture(9, 9).gif().toBuffer(), 'image/png'],
    [cut, 'image/jpeg'],
    // 81 megapixels in a file of a few hundred kilobytes
    [await picture(9000, 9000).png().toBuffer(), 'image/png'],
  ]
  for (const [file, type] of files) {
    const { status, error } = await upload(file, type)
    assert.deepEqual({ status, error }, { status: 422, error: 'invalid_image' })
  }
  assert.equal((await upload(Buffer.alloc(8 * 1024 * 1024 + 1))).status, 413)
  assert.equal((await send('PUT', '{}', 'application/json')).status, 400)
  assert.equal((await send('PUT', 'a=b', 'application/x-www-form-urlencoded')).status, 415)

  assert.deepEqual(await readdir(uploads), [imageUrl.split('/').pop()])
  assert.equal((await fetch(url + imageUrl)).status, 200)
})

test('a new image gets a new address, and the old file is deleted', async () => {
  const first = await uploadGoodImage()
  const second = await uploadGoodImage()
  assert.notEqual(second, first)
  assert.equal((await fetch(url + first)).status, 404)
  assert.equal((await fetch(url + second)).status, 200)
  assert.equal((await readdir(uploads)).length, 1)
})

test('uploads at the same time leave one file, the one the product points to', async () => {
  await Promise.all(Array.from({ length: 5 }, uploadGoodImage))
  const { imageUrl } = await prisma.product.findUniqueOrThrow({ where: { id: productId } })
  assert.deepEqual(await readdir(uploads), [imageUrl?.split('/').pop()])
})

test('removes the image and its file, and does nothing the second time', async () => {
  await uploadGoodImage()
  for (let time = 0; time < 2; time++) {
    const { status, imageUrl } = await remove()
    assert.deepEqual({ status, imageUrl }, { status: 200, imageUrl: null })
    assert.deepEqual(await readdir(uploads), [])
  }
})

test('only the admin changes images, and only of products that exist', async () => {
  const imageUrl = await uploadGoodImage()
  const file = await picture(40, 30).jpeg().toBuffer()
  for (const change of [remove, (options: { who?: Who; id?: number }) => upload(file, 'image/jpeg', options)]) {
    assert.equal((await change({ who: 'nobody' })).status, 401)
    assert.equal((await change({ who: 'customer' })).status, 403)
    assert.equal((await change({ id: 999_999 })).status, 404)
  }
  assert.deepEqual(await readdir(uploads), [imageUrl.split('/').pop()])
})

test('serves nothing but its own images', async () => {
  const names = ['..%2F..%2Fpackage.json', '..%2Fpackage.json', '%2Fetc%2Fpasswd', 'x.webp', '00000000-0000-0000-0000-000000000000.webp']
  for (const name of names) assert.equal((await fetch(`${url}/api/images/${name}`)).status, 404, name)
})
