import { Router } from 'express'
import type { Response } from 'express'
import { getSessionToken, requireRole, SESSION_COOKIE, sessionCookieOptions } from '../middleware/auth.ts'
import { limitRequests } from '../middleware/limits.ts'
import { getSessionUser, logIn, logOut, register, SESSION_LIFETIME_MS } from '../services/auth.ts'
import type { App } from '../services/auth.ts'
import { requestPasswordReset, resetPassword } from '../services/passwordResets.ts'
import { isObject, sendInvalidRequest } from './parse.ts'

export const authRoutes = Router()

// Counts failed logins per address. Our own failures (5xx) do not count, or an outage would lock the owner out.
const limitFailedLogins = limitRequests({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode >= 500,
})

// Counts new accounts, and emails that turn out to have one. A typo creates nothing and tells nothing, so it is free.
const limitRegistrations = limitRequests({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode === 409,
})

// Each one may send an email. How many go to one person is limited in the service
const limitResetRequests = limitRequests({ windowMs: 60 * 60 * 1000, limit: 20 })

// A link cannot be guessed. This is only against work for nothing
const limitResets = limitRequests({ windowMs: 60 * 60 * 1000, limit: 20 })

const isApp = (value: unknown): value is App => value === 'store' || value === 'admin'

function parseLogin(body: unknown) {
  if (!isObject(body)) return null
  const { email, password, app } = body
  if (typeof email !== 'string' || typeof password !== 'string' || !isApp(app)) return null
  return { email, password, app }
}

/** Only these fields are read. Whatever else is sent, such as a role, is left out. */
function parseRegistration(body: unknown) {
  if (!isObject(body)) return null
  const { name, email, phone, password } = body
  if (typeof name !== 'string' || typeof email !== 'string') return null
  if (typeof phone !== 'string' || typeof password !== 'string') return null
  return { name, email, phone, password }
}

const setSessionCookie = (res: Response, token: string) =>
  res.cookie(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge: SESSION_LIFETIME_MS })

authRoutes.post('/login', limitFailedLogins, async (req, res) => {
  const input = parseLogin(req.body)
  if (!input) return sendInvalidRequest(res)
  const { user, token } = await logIn(input)
  setSessionCookie(res, token)
  res.json({ user })
})

authRoutes.post('/register', limitRegistrations, async (req, res) => {
  const input = parseRegistration(req.body)
  if (!input) return sendInvalidRequest(res)
  const { user, token } = await register(input)
  setSessionCookie(res, token)
  res.status(201).json({ user })
})

authRoutes.post('/forgot-password', limitResetRequests, async (req, res) => {
  const body: unknown = req.body
  if (!isObject(body) || typeof body.email !== 'string') return sendInvalidRequest(res)
  await requestPasswordReset({ email: body.email, language: body.language === 'en' ? 'en' : 'ar' })
  res.sendStatus(204)
})

authRoutes.post('/reset-password', limitResets, async (req, res) => {
  const body: unknown = req.body
  if (!isObject(body) || typeof body.token !== 'string' || typeof body.password !== 'string') return sendInvalidRequest(res)
  const { user, token } = await resetPassword({ token: body.token, password: body.password })
  setSessionCookie(res, token)
  res.json({ user })
})

authRoutes.post('/logout', async (req, res) => {
  const token = getSessionToken(req)
  if (token) await logOut(token)
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions)
  res.sendStatus(204)
})

// For the store, where being logged out is normal and not an error
authRoutes.get('/session', async (req, res) => {
  const token = getSessionToken(req)
  res.json({ user: token ? await getSessionUser(token) : null })
})

authRoutes.get('/me', requireRole('customer', 'admin'), (_req, res) => {
  res.json({ user: res.locals.user })
})
