import { prisma } from '../data/client.ts'

export async function pingDatabase(): Promise<void> {
  await prisma.$queryRaw`SELECT 1`
}
