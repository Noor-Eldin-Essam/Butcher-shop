import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { before, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { hashPassword } = await import('../src/services/passwords.ts')
const url = await startServer(app)

const admin = { email: 'admin@example.com', password: 'admin-test-password' }
const customer = { email: 'customer@example.com', password: 'customer-test-password' }

before(async () => {
  await prisma.user.create({
    data: { name: 'Admin', email: admin.email, passwordHash: await hashPassword(admin.password), role: 'admin' },
  })
  await prisma.user.create({
    data: { name: 'Customer', email: customer.email, passwordHash: await hashPassword(customer.password) },
  })
})

// Failed logins are counted per address and email, so every test comes from its own
let lastAddress = 0
const newAddress = () => `203.0.113.${++lastAddress}`

function send(path: string, body: unknown, headers: Record<string, string> = {}) {
  return fetch(url + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': newAddress(), ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

const get = (path: string, cookie = '') => fetch(url + path, { headers: { cookie } })
const cookieOf = (response: Response) => response.headers.get('set-cookie')?.split(';')[0] ?? ''

test('admin logs in and stays logged in', async () => {
  const response = await send('/api/auth/login', { ...admin, app: 'admin' })
  assert.equal(response.status, 200)
  const setCookie = response.headers.get('set-cookie') ?? ''
  assert.match(setCookie, /^session=[\w-]{43}; Max-Age=604800; Path=\/; Expires=.+; HttpOnly; SameSite=Lax$/)

  const me = await get('/api/auth/me', cookieOf(response))
  assert.equal(me.status, 200)
  const { user } = (await me.json()) as { user: Record<string, unknown> }
  assert.deepEqual(Object.keys(user).toSorted(), ['email', 'id', 'name', 'phone', 'role'])
  assert.equal(user.role, 'admin')
})

test('email case and surrounding spaces do not matter', async () => {
  const response = await send('/api/auth/login', { ...admin, email: '  Admin@Example.COM ', app: 'admin' })
  assert.equal(response.status, 200)
})

test('a wrong password and an unknown email get the same answer', async () => {
  const answers = await Promise.all(
    [
      { ...admin, password: 'wrong' },
      { ...admin, email: 'nobody@example.com' },
      { ...admin, email: 'not an email' },
      { ...admin, email: 'nul\0@example.com' },
      { ...admin, password: '' },
    ].map(async (login) => {
      const response = await send('/api/auth/login', { ...login, app: 'admin' })
      return { status: response.status, body: await response.text(), cookie: response.headers.get('set-cookie') }
    }),
  )
  for (const answer of answers) {
    assert.deepEqual(answer, { status: 401, body: '{"error":"invalid_credentials"}', cookie: null })
  }
})

test('a password over 72 bytes does not match by its beginning', async () => {
  const password = 'x'.repeat(72)
  const email = 'long@example.com'
  await prisma.user.create({ data: { name: 'Long', email, passwordHash: await hashPassword(password) } })
  assert.equal((await send('/api/auth/login', { email, password, app: 'store' })).status, 200)
  assert.equal((await send('/api/auth/login', { email, password: `${password}y`, app: 'store' })).status, 401)
})

test('a customer cannot log in to the admin app, and gets no session', async () => {
  const before = await prisma.session.count()
  const response = await send('/api/auth/login', { ...customer, app: 'admin' })
  assert.equal(response.status, 403)
  assert.deepEqual(await response.json(), { error: 'forbidden' })
  assert.equal(response.headers.get('set-cookie'), null)
  assert.equal(await prisma.session.count(), before)
})

test('customers and admins both log in to the store', async () => {
  for (const login of [customer, admin]) {
    assert.equal((await send('/api/auth/login', { ...login, app: 'store' })).status, 200)
  }
})

test('admin routes need an admin', async () => {
  const customerCookie = cookieOf(await send('/api/auth/login', { ...customer, app: 'store' }))
  const adminCookie = cookieOf(await send('/api/auth/login', { ...admin, app: 'admin' }))
  assert.equal((await get('/api/admin/anything')).status, 401)
  assert.equal((await get('/api/admin/anything', 'session=made-up')).status, 401)
  assert.equal((await get('/api/admin/anything', customerCookie)).status, 403)
  assert.equal((await get('/API/Admin/anything', customerCookie)).status, 403)
  // 404 means the request passed the check: there are no admin routes yet
  assert.equal((await get('/api/admin/anything', adminCookie)).status, 404)
})

test('logging out ends this session only', async () => {
  const cookie = cookieOf(await send('/api/auth/login', { ...admin, app: 'admin' }))
  const otherCookie = cookieOf(await send('/api/auth/login', { ...admin, app: 'admin' }))
  const response = await send('/api/auth/logout', {}, { cookie })
  assert.equal(response.status, 204)
  assert.match(response.headers.get('set-cookie') ?? '', /^session=; .*Expires=Thu, 01 Jan 1970/)
  assert.equal((await get('/api/auth/me', cookie)).status, 401)
  assert.equal((await get('/api/auth/me', otherCookie)).status, 200)
  assert.equal((await send('/api/auth/logout', {})).status, 204)
})

test('an expired session is refused, and removed at the next login', async () => {
  const cookie = cookieOf(await send('/api/auth/login', { ...admin, app: 'admin' }))
  const tokenHash = createHash('sha256').update(cookie.replace('session=', '')).digest('hex')
  await prisma.session.update({ where: { tokenHash }, data: { expiresAt: new Date(Date.now() - 1000) } })
  assert.equal((await get('/api/auth/me', cookie)).status, 401)
  await send('/api/auth/login', { ...admin, app: 'admin' })
  assert.equal(await prisma.session.count({ where: { tokenHash } }), 0)
})

test('the sixth attempt after five failures for an email is refused, for that address only', async () => {
  const address = { 'x-forwarded-for': newAddress() }
  const attempt = (password: string, headers = address) =>
    send('/api/auth/login', { ...admin, password, app: 'admin' }, headers)
  assert.equal((await attempt(admin.password)).status, 200)
  for (let i = 0; i < 5; i++) assert.equal((await attempt('wrong')).status, 401)
  const blocked = await attempt(admin.password)
  assert.equal(blocked.status, 429)
  assert.deepEqual(await blocked.json(), { error: 'too_many_attempts' })
  assert.equal((await attempt(admin.password, { 'x-forwarded-for': newAddress() })).status, 200)
})

test('failures for one email do not stop the others on the same address, until there are fifty', async () => {
  const address = { 'x-forwarded-for': newAddress() }
  const logIn = (email: string, password: string) => send('/api/auth/login', { email, password, app: 'store' }, address)
  const fail = (email: string) => Promise.all(Array.from({ length: 5 }, () => logIn(email, 'wrong')))
  await fail(admin.email)
  // Refused for this email, however it is written, and free for the address
  for (let i = 0; i < 60; i++) assert.equal((await logIn(' ADMIN@example.com', 'wrong')).status, 429)
  assert.equal((await logIn(customer.email, customer.password)).status, 200)

  await Promise.all(Array.from({ length: 9 }, (_, i) => fail(`unknown${i}@example.com`)))
  assert.equal((await logIn(customer.email, customer.password)).status, 429)
})

test('a made-up X-Forwarded-For does not reset the limit', async () => {
  const client = newAddress()
  const statuses = []
  for (let i = 0; i < 6; i++) {
    // The client's own header, then what Traefik adds (the client), then what nginx adds (Traefik)
    const headers = { 'x-forwarded-for': `198.51.100.${i}, ${client}, 172.18.0.2` }
    statuses.push((await send('/api/auth/login', { ...admin, password: 'wrong', app: 'admin' }, headers)).status)
  }
  assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429])
})

test('requests that change something must be JSON', async () => {
  const form = { 'content-type': 'application/x-www-form-urlencoded' }
  assert.equal((await send('/api/auth/login', 'email=a&password=b', form)).status, 415)
  assert.equal((await send('/api/auth/login', '{}', { 'content-type': 'text/plain' })).status, 415)
  assert.equal((await fetch(`${url}/api/auth/logout`, { method: 'POST' })).status, 415)
})

test('a malformed login is a 400, not a crash', async () => {
  for (const body of ['{', '[]', '{}', { ...admin, app: 'other' }, { ...admin, email: { contains: '@' }, app: 'admin' }]) {
    const response = await send('/api/auth/login', body)
    assert.equal(response.status, 400)
    assert.deepEqual(await response.json(), { error: 'invalid_request' })
  }
})

test('neither passwords nor tokens are stored as they are', async () => {
  const cookie = cookieOf(await send('/api/auth/login', { ...admin, app: 'admin' }))
  const stored = JSON.stringify([
    await prisma.user.findMany({ omit: { passwordHash: false } }),
    await prisma.session.findMany(),
  ])
  for (const secret of [admin.password, customer.password, cookie.replace('session=', '')]) {
    assert.ok(!stored.includes(secret))
  }
  assert.ok(!JSON.stringify(await prisma.user.findMany()).includes('passwordHash'))
})

test('the database refuses an email that is not in lower case', async () => {
  await assert.rejects(
    prisma.user.create({ data: { name: 'Twin', email: 'Admin@example.com', passwordHash: 'x' } }),
    /users_email_lowercase_check/,
  )
})
