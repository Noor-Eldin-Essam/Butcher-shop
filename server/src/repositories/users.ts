import { prisma } from '../data/client.ts'
import type { UserRole } from '../data/generated/enums.ts'

export type AccountDetails = { name: string; email: string; passwordHash: string; role: UserRole }

export function findUserWithPassword(email: string) {
  return prisma.user.findUnique({ where: { email }, omit: { passwordHash: false } })
}

export function findAdminWithPassword() {
  return prisma.user.findFirst({ where: { role: 'admin' }, orderBy: { id: 'asc' }, omit: { passwordHash: false } })
}

export async function createUser(details: AccountDetails): Promise<void> {
  await prisma.user.create({ data: details })
}

/** Changes how the user logs in and ends every session they have, in one step. */
export async function replaceLogin(userId: number, login: Omit<AccountDetails, 'name'>): Promise<void> {
  await prisma.user.update({ where: { id: userId }, data: { ...login, sessions: { deleteMany: {} } } })
}
