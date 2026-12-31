import { prisma } from '../data/client.ts'

export async function createSession(session: { tokenHash: string; userId: number; expiresAt: Date }): Promise<void> {
  await prisma.session.create({ data: session })
}

/** Null for a blocked customer too: a login at the same moment as the block may have left a session behind. */
export async function findActiveSessionUser(tokenHash: string) {
  const session = await prisma.session.findUnique({
    where: { tokenHash, expiresAt: { gt: new Date() }, user: { blockedAt: null } },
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
