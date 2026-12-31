import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from './generated/client.ts'

// Connection settings come from the PGHOST, PGPORT, PGUSER, PGPASSWORD and PGDATABASE variables
const adapter = new PrismaPg(
  { connectionTimeoutMillis: 5000 },
  { onPoolError: (error) => console.error('Database connection lost:', error.message) },
)

export const prisma = new PrismaClient({
  adapter,
  // Queries leave the password hash out unless they ask for it
  omit: { user: { passwordHash: true } },
})
