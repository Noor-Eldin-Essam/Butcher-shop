import { prisma } from '../data/client.ts'
import type { Prisma } from '../data/generated/client.ts'

export type SavedAddressParts = {
  area: string
  street: string
  building: string
  floor: string | null
  apartment: string | null
  landmark: string | null
}

const newestFirst = [{ usedAt: 'desc' as const }, { id: 'desc' as const }]

/** The addresses a customer has ordered to, the last one used first. */
export function findSavedAddresses(userId: number) {
  return prisma.savedAddress.findMany({ where: { userId }, orderBy: newestFirst })
}

/**
 * Keeps an address for the next order, once, and only the `limit` that were used last. The caller has the customer's
 * row locked, so two orders at the same moment cannot save it twice.
 */
export async function rememberAddress(
  tx: Prisma.TransactionClient,
  userId: number,
  parts: SavedAddressParts,
  limit: number,
): Promise<void> {
  const known = await tx.savedAddress.findFirst({ where: { userId, ...parts } })
  if (known) await tx.savedAddress.update({ where: { id: known.id }, data: { usedAt: new Date() } })
  else await tx.savedAddress.create({ data: { userId, ...parts, usedAt: new Date() } })

  const old = await tx.savedAddress.findMany({ where: { userId }, orderBy: newestFirst, skip: limit, select: { id: true } })
  if (old.length > 0) await tx.savedAddress.deleteMany({ where: { id: { in: old.map(({ id }) => id) } } })
}
