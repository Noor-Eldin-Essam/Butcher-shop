import type { Language } from '../i18n/language.ts'
import { request } from './client.ts'

export type User = { id: number; name: string; email: string; phone: string | null; role: 'customer' | 'admin' }

/** Null when nobody is logged in. */
export async function getCurrentUser(signal: AbortSignal): Promise<User | null> {
  const { user } = (await request('/auth/session', { signal })) as { user: User | null }
  return user
}

export async function logIn(login: { email: string; password: string }): Promise<void> {
  await request('/auth/login', { method: 'POST', body: { ...login, app: 'store' } })
}

/** Makes the account and logs in to it. */
export async function register(details: { name: string; email: string; phone: string; password: string }): Promise<void> {
  await request('/auth/register', { method: 'POST', body: details })
}

export async function logOut(): Promise<void> {
  await request('/auth/logout', { method: 'POST' })
}

/** Sends a link, if there is an account with this email. The server does not say whether there is. */
export async function requestPasswordLink(email: string, language: Language): Promise<void> {
  await request('/auth/forgot-password', { method: 'POST', body: { email, language } })
}

/** Changes the password and logs in. `token` comes from the link. */
export async function resetPassword(token: string, password: string): Promise<void> {
  await request('/auth/reset-password', { method: 'POST', body: { token, password } })
}
