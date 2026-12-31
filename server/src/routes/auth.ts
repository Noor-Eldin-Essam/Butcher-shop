import { Router } from 'express'
import type { RequestHandler, Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import { getSessionToken, requireRole, SESSION_COOKIE, sessionCookieOptions } from '../middleware/auth.ts'
import { getSessionUser, logIn, logOut, register, SESSION_LIFETIME_MS } from '../services/auth.ts'
import type { App } from '../services/auth.ts'
import { BusinessError } from '../services/errors.ts'
import { isObject, sendInvalidRequest } from './parse.ts'

export const authRoutes = Router()

const refuseTooManyAttempts: RequestHandler = (_req, _res, next) => next(new BusinessError('too_many_attempts'))

// Counts failed logins per address. Our own failures (5xx) do not count, or an outage would lock the owner out.
const limitFailedLogins = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode >= 500,
  standardHeaders: false,
  legacyHeaders: false,
  handler: refuseTooManyAttempts,
})

// Counts new accounts, and emails that turn out to have one. A typo creates nothing and tells nothing, so it is free.
const limitRegistrations = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  skipFailedRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode === 409,
  standardHeaders: false,
  legacyHeaders: false,
  handler: refuseTooManyAttempts,
})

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
