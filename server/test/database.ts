import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { after } from 'node:test'
import { promisify } from 'node:util'
import pg from 'pg'

const run = promisify(execFile)

async function runOnServer(sql: string) {
  const client = new pg.Client({ database: 'postgres' })
  await client.connect()
  try {
    await client.query(sql)
  } finally {
    await client.end()
  }
}

/**
 * Gives a test file its own migrated database and drops it at the end, so tests never touch real data.
 * Call it before importing anything from src: the connection reads PGDATABASE when it is created.
 */
export async function useTestDatabase() {
  const name = `test_${randomUUID().replaceAll('-', '')}`
  await runOnServer(`CREATE DATABASE ${name}`)
  process.env.PGDATABASE = name

  const drop = () => runOnServer(`DROP DATABASE IF EXISTS ${name} WITH (FORCE)`)
  after(async () => {
    const { prisma } = await import('../src/data/client.ts')
    await prisma.$disconnect()
    await drop()
  })

  await run('npx', ['prisma', 'migrate', 'deploy'])
  return { drop }
}
