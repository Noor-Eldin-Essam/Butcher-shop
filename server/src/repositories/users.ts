import { prisma } from '../data/client.ts'
import type { UserRole } from '../data/generated/enums.ts'
import { translateErrors } from './errors.ts'

export type AccountDetails = { name: string; email: string; passwordHash: string; role: UserRole; phone?: string }

export function findUserWithPassword(email: string) {
  return prisma.user.findUnique({ where: { email }, omit: { passwordHash: false } })
}

export function findAdminWithPassword() {
  return prisma.user.findFirst({ where: { role: 'admin' }, orderBy: { id: 'asc' }, omit: { passwordHash: false } })
}

export function createUser(details: AccountDetails) {
  return translateErrors(prisma.user.create({ data: details }))
}

/** Changes how the user logs in and ends every session they have, in one step. */
export async function replaceLogin(userId: number, login: Omit<AccountDetails, 'name' | 'phone'>): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { ...login, sessions: { deleteMany: {} } } })
}

// In LIKE these stand for any text, but here they are what was typed
const escapeLike = (text: string) => text.replace(/[\\%_]/g, '\\$&')

/** Customers whose name, email or phone has the text in it, newest first. */
export function findCustomers(filter: { text: string; phone: string | null; limit: number }) {
  const text = { contains: escapeLike(filter.text), mode: 'insensitive' as const }
  return prisma.user.findMany({
    where: {
      role: 'customer',
      OR: [{ name: text }, { email: text }, ...(filter.phone ? [{ phone: { contains: filter.phone } }] : [])],
    },
    orderBy: { id: 'desc' },
    take: filter.limit,
  })
}

/** Also ends every session the customer has. An admin counts as a missing row. */
export async function replaceCustomerPassword(id: number, passwordHash: string): Promise<void> {
  await translateErrors(
    prisma.user.update({ where: { id, role: 'customer' }, data: { passwordHash, sessions: { deleteMany: {} } } }),
  )
}

/** Blocking also ends every session and password link the customer has. An admin counts as a missing row. */
export async function setCustomerBlocked(id: number, isBlocked: boolean): Promise<void> {
  const ending = { sessions: { deleteMany: {} }, passwordResets: { deleteMany: {} } }
  const data = isBlocked ? { blockedAt: new Date(), ...ending } : { blockedAt: null }
  await translateErrors(prisma.user.update({ where: { id, role: 'customer' }, data }))
}
