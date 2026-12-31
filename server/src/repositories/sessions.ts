import { prisma } from '../data/client.ts'

export async function createSession(session: { tokenHash: string; userId: number; expiresAt: Date }): Promise<void> {
  await prisma.session.create({ data: session })
}

export async function findActiveSessionUser(tokenHash: string) {
  const session = await prisma.session.findUnique({
    where: { tokenHash, expiresAt: { gt: new Date() } },
    include: { user: true },
  })
  return session?.user ?? null
}

export async function deleteSession(tokenHash: string): Promise<void> {
  await prisma.session.deleteMany({ where: { tokenHash } })
}

export async function deleteExpiredSessions(): Promise<void> {
  await prisma.session.deleteMany({ where: { expiresAt: { lte: new Date() } } })
}
