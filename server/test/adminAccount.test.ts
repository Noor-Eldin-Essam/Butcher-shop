import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { useTestDatabase } from './database.ts'

await useTestDatabase()
const { prisma } = await import('../src/data/client.ts')
const { syncAdminAccount } = await import('../src/services/adminAccount.ts')
const { getSessionUser, logIn } = await import('../src/services/auth.ts')
const { hashPassword } = await import('../src/services/passwords.ts')

const settings = { email: 'owner@example.com', password: 'first-test-password' }
const logInAsAdmin = (login = settings) => logIn({ ...login, app: 'admin' })

beforeEach(async () => {
  await prisma.user.deleteMany()
})

test('creates the admin once, and restarting keeps sessions', async () => {
  await syncAdminAccount(settings)
  const { token } = await logInAsAdmin()
  await syncAdminAccount({ ...settings, email: ' Owner@Example.com ' })
  assert.equal(await prisma.user.count(), 1)
  assert.equal((await getSessionUser(token))?.role, 'admin')
})

test('a new password replaces the old one and ends old sessions', async () => {
  await syncAdminAccount(settings)
  const { token } = await logInAsAdmin()
  const changed = { ...settings, password: 'second-test-password' }
  await syncAdminAccount(changed)
  assert.equal(await getSessionUser(token), null)
  await assert.rejects(logInAsAdmin(), { code: 'invalid_credentials' })
  await logInAsAdmin(changed)
})

test('a new email moves the same account', async () => {
  await syncAdminAccount(settings)
  const { user, token } = await logInAsAdmin()
  const changed = { ...settings, email: 'new-owner@example.com' }
  await syncAdminAccount(changed)
  assert.equal(await getSessionUser(token), null)
  await assert.rejects(logInAsAdmin(), { code: 'invalid_credentials' })
  assert.equal((await logInAsAdmin(changed)).user.id, user.id)
  assert.equal(await prisma.user.count(), 1)
})

test('never turns an existing customer into the admin', async () => {
  const customer = { email: settings.email, password: 'customer-test-password' }
  const passwordHash = await hashPassword(customer.password)
  await prisma.user.create({ data: { name: 'Early customer', email: customer.email, passwordHash } })
  const { token } = await logIn({ ...customer, app: 'store' })
  await assert.rejects(syncAdminAccount(settings), /already belongs to a customer/)
  assert.equal((await getSessionUser(token))?.role, 'customer')
  await assert.rejects(logInAsAdmin(customer), { code: 'forbidden' })
})

test('refuses to merge the admin into an existing customer', async () => {
  await syncAdminAccount(settings)
  await prisma.user.create({ data: { name: 'Customer', email: 'taken@example.com', passwordHash: 'x' } })
  await assert.rejects(syncAdminAccount({ ...settings, email: 'taken@example.com' }), /already belongs to a customer/)
  await logInAsAdmin()
})

test('refuses missing or weak settings without repeating the password', async () => {
  const cases: [{ email?: string; password?: string }, RegExp][] = [
    [{}, /ADMIN_EMAIL is missing/],
    [{ ...settings, email: 'owner' }, /ADMIN_EMAIL is missing or is not/],
    [{ email: settings.email }, /ADMIN_PASSWORD is missing/],
    [{ ...settings, password: 'elevenchars' }, /shorter than 12/],
    [{ ...settings, password: 'ك'.repeat(37) }, /longer than 72 bytes/],
  ]
  for (const [value, message] of cases) {
    await assert.rejects(syncAdminAccount(value), (error: Error) => {
      assert.match(error.message, message)
      assert.ok(!value.password || !error.message.includes(value.password))
      return true
    })
  }
  assert.equal(await prisma.user.count(), 0)
})
