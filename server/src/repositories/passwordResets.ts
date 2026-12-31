import { prisma } from '../data/client.ts'

/** Somebody who can use a link: a customer who is not blocked. The admin's password comes from the server's settings. */
const customer = { role: 'customer' as const, blockedAt: null }

/**
 * Keeps a new link for the customer with this email. False when there is no such customer, or they have `limit` links
 * already. The row is locked, so many requests at once cannot pass the limit together.
 */
export function createPasswordReset(link: { email: string; tokenHash: string; expiresAt: Date; limit: number }): Promise<boolean> {
  const { email, tokenHash, expiresAt, limit } = link
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM users WHERE email = ${email} FOR NO KEY UPDATE`
    const user = await tx.user.findUnique({ where: { email, ...customer }, select: { id: true } })
    if (!user) return false
    await tx.passwordReset.deleteMany({ where: { expiresAt: { lte: new Date() } } })
    if ((await tx.passwordReset.count({ where: { userId: user.id } })) >= limit) return false
    await tx.passwordReset.create({ data: { tokenHash, userId: user.id, expiresAt } })
    return true
  })
}

/** Whose link it is, or null when it is unknown, used or too old. */
export async function findPasswordReset(tokenHash: string): Promise<number | null> {
  const where = { tokenHash, expiresAt: { gt: new Date() }, user: customer }
  return (await prisma.passwordReset.findUnique({ where }))?.userId ?? null
}

/**
 * Changes the password, and ends every session and every other link the customer has. Null when the link was used in the
 * meantime: only one of two requests can delete it.
 */
export function usePasswordReset(tokenHash: string, passwordHash: string) {
  return prisma.$transaction(async (tx) => {
    const where = { tokenHash, expiresAt: { gt: new Date() }, user: customer }
    const reset = await tx.passwordReset.findUnique({ where })
    if (!reset || (await tx.passwordReset.deleteMany({ where: { tokenHash } })).count === 0) return null
    return tx.user.update({
      where: { id: reset.userId },
      data: { passwordHash, sessions: { deleteMany: {} }, passwordResets: { deleteMany: {} } },
    })
  })
}
