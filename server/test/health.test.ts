import assert from 'node:assert/strict'
import { test } from 'node:test'
import { useTestDatabase } from './database.ts'
import { startServer } from './server.ts'

const database = await useTestDatabase()
const { app } = await import('../src/app.ts')

const url = `${await startServer(app)}/api/health`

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
