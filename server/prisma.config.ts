import { defineConfig } from 'prisma/config'

// The Prisma CLI needs a URL, so build it from the same PG* variables the server uses
const { PGHOST = 'localhost', PGPORT = '5432', PGUSER = '', PGPASSWORD = '', PGDATABASE = '' } = process.env
const credentials = `${encodeURIComponent(PGUSER)}:${encodeURIComponent(PGPASSWORD)}`

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: `postgresql://${credentials}@${PGHOST}:${PGPORT}/${encodeURIComponent(PGDATABASE)}` },
})
