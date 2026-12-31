import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import { after, test } from 'node:test'
import { useTestDatabase } from './database.ts'

const database = await useTestDatabase()
const { app } = await import('../src/app.ts')

const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
after(() => server.close())
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/health`

test('reports ok while the database answers', async () => {
  const response = await fetch(url)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok', database: 'ok' })
})

test('reports 503 when the database is gone, without saying why', async (t) => {
  t.mock.method(console, 'error', () => {})
  await database.drop()
  const response = await fetch(url)
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { status: 'error', database: 'unavailable' })
})
