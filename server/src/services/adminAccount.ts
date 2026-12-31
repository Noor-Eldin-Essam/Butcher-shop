import { createUser, findAdminWithPassword, findUserWithPassword, replaceLogin } from '../repositories/users.ts'
import { normalizeEmail } from './email.ts'
import { hashPassword, isPasswordTooLong, verifyPassword } from './passwords.ts'

const MIN_PASSWORD_LENGTH = 12

/**
 * Makes the one admin account match ADMIN_EMAIL and ADMIN_PASSWORD. Runs every time the server starts.
 * When either has changed, the old login and its sessions stop working.
 */
export async function syncAdminAccount(settings: { email?: string; password?: string }): Promise<void> {
  const email = normalizeEmail(settings.email ?? '')
  const password = settings.password ?? ''
  if (email === null) throw new Error('ADMIN_EMAIL is missing or is not an email address')
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`ADMIN_PASSWORD is missing or shorter than ${MIN_PASSWORD_LENGTH} characters`)
  }
  if (isPasswordTooLong(password)) throw new Error('ADMIN_PASSWORD is longer than 72 bytes')

  const admin = await findAdminWithPassword()
  if (admin?.email === email && (await verifyPassword(password, admin.passwordHash))) return

  const emailOwner = await findUserWithPassword(email)
  if (admin && emailOwner && emailOwner.id !== admin.id) {
    throw new Error('ADMIN_EMAIL already belongs to a customer account')
  }

  const login = { email, passwordHash: await hashPassword(password), role: 'admin' as const }
  const account = admin ?? emailOwner
  if (account) await replaceLogin(account.id, login)
  else await createUser({ name: 'الإدارة', ...login })
}
