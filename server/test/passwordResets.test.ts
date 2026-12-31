import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'
import { startMailServer } from './smtp.ts'

await useTestDatabase()
const { mails, port } = await startMailServer()
Object.assign(process.env, { SMTP_HOST: '127.0.0.1', SMTP_PORT: String(port), MAIL_FROM: 'shop@example.com', STORE_URL: 'https://store.example' })
const { app } = await import('../src/app.ts')
const { prisma } = await import('../src/data/client.ts')
const { hashPassword } = await import('../src/services/passwords.ts')
const url = await startServer(app)

const [mona, admin, oldPassword, newPassword] = ['mona@example.com', 'admin@example.com', 'mona-old-password', 'mona-new-password']
const passwordHash = await hashPassword(oldPassword)
let lastAddress = 0

function send(path: string, body: unknown = {}, headers: Record<string, string> = {}) {
  const address = `203.0.${Math.floor(++lastAddress / 250)}.${lastAddress % 250}`
  return fetch(`${url}/api${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': address, ...headers },
    body: JSON.stringify(body),
  })
}
const forgot = (email: string, more = {}, headers = {}) => send('/auth/forgot-password', { email, ...more }, headers)
const reset = (token: string, password = newPassword) => send('/auth/reset-password', { token, password })
const logIn = (email: string, password: string, app = 'store') => send('/auth/login', { email, password, app })
const cookieOf = (response: Response) => response.headers.get('set-cookie')?.split(';')[0] ?? ''
const me = async (cookie: string) => (await fetch(`${url}/api/auth/me`, { headers: { cookie } })).status

/** The mail goes after the answer. */
async function waitForMails(count: number) {
  for (let i = 0; i < 100 && mails.length < count; i++) await wait(20)
  assert.equal(mails.length, count)
}
const linkIn = (content: string) => /https:\/\/store\.example(\/en)?\/reset-password#([\w-]{43})/.exec(content.replace(/=\n/g, '').replaceAll('=3D', '='))
async function getToken(): Promise<string> {
  mails.length = 0
  assert.equal((await forgot(mona)).status, 204)
  await waitForMails(1)
  const [, , token] = linkIn(readText(mails[0]?.content ?? '')) ?? []
  assert.ok(token)
  return token
}
/** The plain text part, whichever way it was packed. */
function readText(content: string) {
  const part = content.split(/\n--[^\n]+\n/).find((piece) => piece.includes('text/plain')) ?? ''
  const body = part.slice(part.indexOf('\n\n') + 2)
  return part.includes('base64') ? Buffer.from(body, 'base64').toString() : body
}

beforeEach(async () => {
  mails.length = 0
  await prisma.user.deleteMany()
  await prisma.user.create({ data: { name: 'Mona <b>', email: mona, passwordHash } })
  await prisma.user.create({ data: { name: 'Admin', email: admin, passwordHash, role: 'admin' } })
})

test('a link changes the password once, ends the old sessions and logs in', async () => {
  const oldCookie = cookieOf(await logIn(mona, oldPassword))
  const token = await getToken()
  assert.equal(mails[0]?.to, mona)
  assert.ok(!JSON.stringify(await prisma.passwordReset.findMany()).includes(token))

  const response = await reset(token)
  assert.equal(response.status, 200)
  assert.equal(await me(cookieOf(response)), 200)
  assert.equal(await me(oldCookie), 401)
  assert.equal((await logIn(mona, oldPassword)).status, 401)
  assert.equal((await logIn(mona, newPassword)).status, 200)

  const again = await reset(token, 'another-password')
  assert.deepEqual([again.status, await again.json()], [410, { error: 'invalid_reset_link' }])
})

test('of many uses of one link at once, one works', async () => {
  const token = await getToken()
  const answers = await Promise.all(Array.from({ length: 5 }, (_, index) => reset(token, `new-password-${index}`)))
  assert.deepEqual(answers.map(({ status }) => status).toSorted((a, b) => a - b), [200, 410, 410, 410, 410])
})

test('an old link, a made-up one and a short password are refused', async () => {
  const token = await getToken()
  assert.equal((await reset(token, '1234567')).status, 400)
  assert.equal((await reset('x'.repeat(43))).status, 410)
  assert.equal((await send('/auth/reset-password', { token: null, password: newPassword })).status, 400)
  await prisma.passwordReset.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } })
  assert.equal((await reset(token)).status, 410)
  assert.equal((await logIn(mona, oldPassword)).status, 200)
})

test('the answer is the same when nobody has the email, and the admin never gets a link', async () => {
  for (const email of ['nobody@example.com', admin, ' MONA@example.com ']) assert.equal((await forgot(email)).status, 204, email)
  await waitForMails(1)
  await wait(100)
  assert.deepEqual(mails.map(({ to }) => to), [mona])
  assert.equal((await forgot('not an email')).status, 400)
})

test('one person gets three links an hour, even when asked for all at once', async () => {
  const answers = await Promise.all(Array.from({ length: 8 }, () => forgot(mona)))
  assert.ok(answers.every(({ status }) => status === 204))
  await waitForMails(3)
  await wait(100)
  assert.equal(mails.length, 3)
})

test('one address can ask twenty times an hour', async () => {
  const address = { 'x-forwarded-for': '198.51.100.7' }
  for (let i = 0; i < 20; i++) assert.equal((await forgot('nobody@example.com', {}, address)).status, 204)
  assert.equal((await forgot('nobody@example.com', {}, address)).status, 429)
})

test('the link leads to our own store in the customer\'s language, whatever the request says', async () => {
  await forgot(mona, { language: 'en' }, { host: 'evil.example', origin: 'https://evil.example' })
  await waitForMails(1)
  const content = mails[0]?.content ?? ''
  assert.equal(linkIn(readText(content))?.[1], '/en')
  assert.ok(!content.includes('evil') && !content.includes('Mona'))
})

test('a blocked customer is out at once, and comes back when unblocked', async () => {
  const cookie = cookieOf(await logIn(mona, oldPassword))
  const token = await getToken()
  const adminCookie = { cookie: cookieOf(await logIn(admin, oldPassword, 'admin')) }
  const { id } = await prisma.user.findUniqueOrThrow({ where: { email: mona } })

  assert.equal((await send(`/admin/customers/${id}/block`, {}, { cookie })).status, 403)
  assert.equal((await send(`/admin/customers/${id}/block`, {}, adminCookie)).status, 204)
  assert.equal(await me(cookie), 401)
  const refused = await logIn(mona, oldPassword)
  assert.deepEqual([refused.status, await refused.json()], [403, { error: 'account_blocked' }])
  assert.equal((await logIn(mona, 'wrong-password')).status, 401)
  assert.equal((await reset(token)).status, 410)
  mails.length = 0
  assert.equal((await forgot(mona)).status, 204)
  await wait(150)
  assert.equal(mails.length, 0)

  assert.equal((await send(`/admin/customers/${id}/unblock`, {}, adminCookie)).status, 204)
  assert.equal((await logIn(mona, oldPassword)).status, 200)
})

test('an admin cannot be blocked', async () => {
  const cookie = cookieOf(await logIn(admin, oldPassword, 'admin'))
  const { id } = await prisma.user.findUniqueOrThrow({ where: { email: admin } })
  for (const target of [id, 999_999, 'x']) assert.equal((await send(`/admin/customers/${target}/block`, {}, { cookie })).status, 404)
  assert.equal(await me(cookie), 200)
})
