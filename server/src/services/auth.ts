import { createHash, randomBytes } from 'node:crypto'
import { createSession, deleteExpiredSessions, deleteSession, findActiveSessionUser } from '../repositories/sessions.ts'
import { DuplicateRowError } from '../repositories/errors.ts'
import { createUser, findUserWithPassword } from '../repositories/users.ts'
import { normalizeEmail } from './email.ts'
import { BusinessError } from './errors.ts'
import { cleanName } from './names.ts'
import { hashPassword, isPasswordTooLong, verifyPassword } from './passwords.ts'
import { normalizePhone } from './phone.ts'

export const SESSION_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000
const MAX_NAME_LENGTH = 80
const MIN_PASSWORD_LENGTH = 8

export type App = 'store' | 'admin'
export type Role = 'customer' | 'admin'
export type CurrentUser = { id: number; name: string; email: string; phone: string | null; role: Role }

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex')

/** Picks what may leave the server, so new columns stay private until they are added here. */
export const toCurrentUser = ({ id, name, email, phone, role }: CurrentUser): CurrentUser => ({ id, name, email, phone, role })

/** For a password that somebody chooses for their own account. */
export function checkNewPassword(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH || isPasswordTooLong(password)) throw new BusinessError('invalid_password')
}

/** Returns the token for the user's cookie. */
export async function startSession(userId: number): Promise<string> {
  await deleteExpiredSessions()
  const token = randomBytes(32).toString('base64url')
  await createSession({ tokenHash: hashToken(token), userId, expiresAt: new Date(Date.now() + SESSION_LIFETIME_MS) })
  return token
}

export async function logIn(input: { email: string; password: string; app: App }) {
  const email = normalizeEmail(input.email)
  const account = email === null ? null : await findUserWithPassword(email)
  const passwordMatches = await verifyPassword(input.password, account?.passwordHash)
  if (!account || !passwordMatches) throw new BusinessError('invalid_credentials')
  // Only after the right password, so nobody else learns it
  if (account.blockedAt) throw new BusinessError('account_blocked')
  if (input.app === 'admin' && account.role !== 'admin') throw new BusinessError('forbidden')

  return { user: toCurrentUser(account), token: await startSession(account.id) }
}

/** Makes a customer account, never any other role, and logs it in. */
export async function register(input: { name: string; email: string; phone: string; password: string }) {
  const name = cleanName(input.name, MAX_NAME_LENGTH)
  const email = normalizeEmail(input.email)
  const phone = normalizePhone(input.phone)
  if (email === null) throw new BusinessError('invalid_email')
  if (phone === null) throw new BusinessError('invalid_phone')
  checkNewPassword(input.password)

  const passwordHash = await hashPassword(input.password)
  try {
    const user = await createUser({ name, email, phone, passwordHash, role: 'customer' })
    return { user: toCurrentUser(user), token: await startSession(user.id) }
  } catch (error) {
    throw error instanceof DuplicateRowError ? new BusinessError('email_taken') : error
  }
}

export async function logOut(token: string): Promise<void> {
  await deleteSession(hashToken(token))
}

export async function getSessionUser(token: string): Promise<CurrentUser | null> {
  const user = await findActiveSessionUser(hashToken(token))
  return user && toCurrentUser(user)
}
