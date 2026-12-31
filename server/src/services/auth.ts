import { createHash, randomBytes } from 'node:crypto'
import { createSession, deleteExpiredSessions, deleteSession, findActiveSessionUser } from '../repositories/sessions.ts'
import { findUserWithPassword } from '../repositories/users.ts'
import { normalizeEmail } from './email.ts'
import { BusinessError } from './errors.ts'
import { verifyPassword } from './passwords.ts'

export const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000

export type App = 'store' | 'admin'
export type Role = 'customer' | 'admin'
export type CurrentUser = { id: number; name: string; email: string; role: Role }

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Picks what may leave the server, so new columns stay private until they are added here. */
const toCurrentUser = ({ id, name, email, role }: CurrentUser): CurrentUser => ({ id, name, email, role })

export async function logIn(input: { email: string; password: string; app: App }) {
  const email = normalizeEmail(input.email)
  const account = email === null ? null : await findUserWithPassword(email)
  const passwordMatches = await verifyPassword(input.password, account?.passwordHash)
  if (!account || !passwordMatches) throw new BusinessError('invalid_credentials')
  if (input.app === 'admin' && account.role !== 'admin') throw new BusinessError('forbidden')

  await deleteExpiredSessions()
  const token = randomBytes(32).toString('base64url')
  await createSession({
    tokenHash: hashToken(token),
    userId: account.id,
    expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS),
  })
  return { user: toCurrentUser(account), token }
}

export async function logOut(token: string): Promise<void> {
  await deleteSession(hashToken(token))
}

export async function getSessionUser(token: string): Promise<CurrentUser | null> {
  const user = await findActiveSessionUser(hashToken(token))
  return user && toCurrentUser(user)
}
