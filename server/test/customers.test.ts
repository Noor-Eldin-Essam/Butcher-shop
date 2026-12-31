import assert from 'node:assert/strict'
import { before, test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

await useTestDatabase()
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { hashPassword } = await import('../src/services/passwords.ts')
const url = await startServer(app)

const admin = { email: 'admin@example.com', password: 'admin-test-password' }
const newCustomer = { name: 'منى سعيد', email: 'mona@example.com', phone: '01012345678', password: 'mona-password' }

// Registrations are counted per address, so every request comes from its own unless it says otherwise
let lastAddress = 0
const newAddress = () => `203.0.113.${++lastAddress}`

function send(path: string, body: unknown = {}, headers: Record<string, string> = {}) {
  return fetch(url + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': newAddress(), ...headers },
    body: JSON.stringify(body),
  })
}
const register = (changes: Record<string, unknown> = {}, headers = {}) =>
  send('/api/auth/register', { ...newCustomer, ...changes }, headers)
const logIn = (email: string, password: string, app = 'store') => send('/api/auth/login', { email, password, app })
const get = (path: string, cookie = '') => fetch(url + path, { headers: { cookie } })
const cookieOf = (response: Response) => response.headers.get('set-cookie')?.split(';')[0] ?? ''
const findUser = (email: string) => prisma.user.findUniqueOrThrow({ where: { email } })

type Found = { customers: { id: number; email: string }[]; hasMore: boolean }
let adminCookie = ''
async function search(text: string): Promise<string[]> {
  const response = await get(`/api/admin/customers?${new URLSearchParams({ search: text }).toString()}`, adminCookie)
  assert.equal(response.status, 200)
  return ((await response.json()) as Found).customers.map(({ email }) => email)
}

before(async () => {
  await prisma.user.create({
    data: { name: 'Admin', email: admin.email, passwordHash: await hashPassword(admin.password), role: 'admin' },
  })
  adminCookie = cookieOf(await logIn(admin.email, admin.password, 'admin'))
})

test('registering makes a customer and logs them in', async () => {
  const response = await register({ name: '  منى   سعيد ', email: ' Mona@Example.com ' })
  assert.equal(response.status, 201)
  assert.match(response.headers.get('set-cookie') ?? '', /^session=[\w-]{43}; .*HttpOnly; SameSite=Lax$/)
  const { user } = (await response.json()) as { user: Record<string, unknown> }
  assert.deepEqual(user, { id: user.id, name: 'منى سعيد', email: 'mona@example.com', phone: '01012345678', role: 'customer' })

  assert.equal((await get('/api/auth/me', cookieOf(response))).status, 200)
  assert.equal((await logIn('mona@example.com', newCustomer.password)).status, 200)
  assert.equal((await findUser('mona@example.com')).phone, '01012345678')
})

test('anybody may ask who is logged in, and hears null when nobody is', async () => {
  const cookie = cookieOf(await logIn(newCustomer.email, newCustomer.password))
  for (const [sent, email] of [[cookie, newCustomer.email], ['', undefined], ['session=made-up', undefined]] as const) {
    const response = await get('/api/auth/session', sent)
    assert.equal(response.status, 200)
    const { user } = (await response.json()) as { user: { email: string } | null }
    assert.equal(user?.email, email)
    if (email === undefined) assert.equal(user, null)
  }
})

test('nobody chooses their own role', async () => {
  assert.equal((await register({ email: 'sly@example.com', role: 'admin', id: 1 })).status, 201)
  assert.equal((await findUser('sly@example.com')).role, 'customer')
})

test('an email has one account, whatever its case, and also when two arrive together', async () => {
  const taken = await register({ email: 'MONA@example.com', password: 'another-password' })
  assert.equal(taken.status, 409)
  assert.deepEqual(await taken.json(), { error: 'email_taken' })
  assert.equal(taken.headers.get('set-cookie'), null)
  assert.equal((await register({ email: admin.email })).status, 409)

  const twins = await Promise.all([register({ email: 'twin@example.com' }), register({ email: 'Twin@example.com' })])
  assert.deepEqual(twins.map(({ status }) => status).toSorted((a, b) => a - b), [201, 409])
})

test('a phone number is stored in one form', async () => {
  const typed = ['٠١٠١٢٣٤٥٦٧٨', '۰۱۰۱۲۳۴۵۶۷۸', '+20 101 234 5678', '0020-1012345678', '010 1234-5678']
  for (const [index, phone] of typed.entries()) {
    const email = `phone${index}@example.com`
    assert.equal((await register({ email, phone })).status, 201, phone)
    assert.equal((await findUser(email)).phone, '01012345678', phone)
  }
})

test('refuses details that cannot be right, and says which', async () => {
  const wrong: [Record<string, unknown>, string][] = [
    [{ name: '  ' }, 'invalid_name'],
    [{ name: 'x'.repeat(81) }, 'invalid_name'],
    [{ name: 'a\0b' }, 'invalid_name'],
    [{ email: 'not an email' }, 'invalid_email'],
    [{ phone: '0101234567' }, 'invalid_phone'],
    [{ phone: '010123456789' }, 'invalid_phone'],
    [{ phone: '0223456789' }, 'invalid_phone'],
    [{ password: '1234567' }, 'invalid_password'],
    [{ password: 'x'.repeat(73) }, 'invalid_password'],
    [{ password: 'س'.repeat(37) }, 'invalid_password'],
    [{ phone: 1012345678 }, 'invalid_request'],
    [{ password: undefined }, 'invalid_request'],
  ]
  for (const [changes, error] of wrong) {
    const response = await register({ email: 'wrong@example.com', ...changes })
    assert.equal(response.status, 400, error)
    assert.deepEqual(await response.json(), { error })
  }
  assert.equal(await prisma.user.count({ where: { email: 'wrong@example.com' } }), 0)
})

test('the thirty-first account in an hour from one address is refused, but typos do not count', async () => {
  const address = { 'x-forwarded-for': newAddress() }
  const attempt = (email: string, changes = {}) => register({ email, ...changes }, address)
  for (let i = 0; i < 6; i++) assert.equal((await attempt('typo@example.com', { phone: '1' })).status, 400)
  const accounts = await Promise.all(Array.from({ length: 29 }, (_, i) => attempt(`many${i}@example.com`)))
  assert.ok(accounts.every(({ status }) => status === 201))
  assert.equal((await attempt('many0@example.com')).status, 409)
  const blocked = await attempt('many30@example.com')
  assert.equal(blocked.status, 429)
  assert.deepEqual(await blocked.json(), { error: 'too_many_attempts' })
  assert.equal((await register({ email: 'many30@example.com' })).status, 201)
})

test('the admin finds customers by name, email or phone', async () => {
  await register({ name: 'Under_Score 100%', email: 'find_me@example.com', phone: '01199887766' })
  assert.deepEqual(await search('under_score'), ['find_me@example.com'])
  assert.deepEqual(await search('FIND_ME@'), ['find_me@example.com'])
  assert.deepEqual(await search('٩٩٨٨٧'), ['find_me@example.com'])
  assert.deepEqual(await search('+20 119 988 7766'), ['find_me@example.com'])
  assert.deepEqual(await search('100%'), ['find_me@example.com'])
  // Typed as they are, not as "anything"
  assert.deepEqual(await search('find%me'), [])
  assert.deepEqual(await search('findXme'), [])
  assert.ok(!(await search('')).includes(admin.email))
  assert.deepEqual(await search('admin'), [])
})

test('the list says when there are more than it shows, and never sends password hashes', async () => {
  await prisma.user.createMany({
    data: Array.from({ length: 51 }, (_, i) => ({ name: 'Crowd', email: `crowd${i}@example.com`, passwordHash: 'x' })),
  })
  const response = await get('/api/admin/customers?search=crowd', adminCookie)
  const { customers, hasMore } = (await response.json()) as Found
  assert.equal(customers.length, 50)
  assert.equal(customers[0]?.email, 'crowd50@example.com')
  assert.equal(hasMore, true)
  assert.deepEqual(Object.keys(customers[0] ?? {}).toSorted(), ['blockedAt', 'createdAt', 'email', 'id', 'name', 'phone'])
  assert.equal((await get('/api/admin/customers?search=a&search=b', adminCookie)).status, 400)
})

test('a new password replaces the old one and ends its sessions', async (t) => {
  const logged = t.mock.method(console, 'error')
  const oldCookie = cookieOf(await logIn('mona@example.com', newCustomer.password))
  const { id } = await findUser('mona@example.com')
  const response = await send(`/api/admin/customers/${id}/reset-password`, {}, { cookie: adminCookie })
  assert.equal(response.status, 200)
  const { password } = (await response.json()) as { password: string }
  assert.match(password, /^[a-hjkmnp-z2-9]{4}(-[a-hjkmnp-z2-9]{4}){2}$/)

  assert.equal((await get('/api/auth/me', oldCookie)).status, 401)
  assert.equal((await logIn('mona@example.com', newCustomer.password)).status, 401)
  assert.equal((await logIn('mona@example.com', password)).status, 200)
  const stored = JSON.stringify(await prisma.user.findMany({ omit: { passwordHash: false } }))
  assert.ok(!stored.includes(password))
  assert.equal(logged.mock.callCount(), 0)
})

test('an admin password cannot be replaced from here', async () => {
  const { id } = await findUser(admin.email)
  for (const target of [id, 999_999, 'x']) {
    const response = await send(`/api/admin/customers/${target}/reset-password`, {}, { cookie: adminCookie })
    assert.equal(response.status, 404)
  }
  assert.equal((await logIn(admin.email, admin.password, 'admin')).status, 200)
})

test('only an admin sees customers', async () => {
  const cookie = cookieOf(await register({ email: 'curious@example.com' }))
  const { id } = await findUser('curious@example.com')
  assert.equal((await get('/api/admin/customers')).status, 401)
  assert.equal((await get('/api/admin/customers', cookie)).status, 403)
  assert.equal((await send(`/api/admin/customers/${id}/reset-password`, {}, { cookie })).status, 403)
})
