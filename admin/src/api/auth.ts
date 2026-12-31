import { request } from './client.ts'

export type User = { id: number; name: string; email: string; role: 'customer' | 'admin' }

export async function getCurrentUser(): Promise<User> {
  const { user } = (await request('/auth/me')) as { user: User }
  return user
}

export async function logIn(login: { email: string; password: string }): Promise<void> {
  await request('/auth/login', { method: 'POST', body: { ...login, app: 'admin' } })
}

export async function logOut(): Promise<void> {
  await request('/auth/logout', { method: 'POST' })
}
