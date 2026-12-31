import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { getSessionToken, requireRole, SESSION_COOKIE, sessionCookieOptions } from '../middleware/auth.ts'
import { logIn, logOut, SESSION_LIFETIME_MS } from '../services/auth.ts'
import type { App } from '../services/auth.ts'
import { BusinessError } from '../services/errors.ts'

export const authRoutes = Router()

// Counts failed logins per address. Our own failures (5xx) do not count, or an outage would lock the owner out.
const limitFailedLogins = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  requestWasSuccessful: (_req, res) => res.statusCode < 400 || res.statusCode >= 500,
  standardHeaders: false,
  legacyHeaders: false,
  handler: (_req, _res, next) => next(new BusinessError('too_many_attempts')),
})

const isApp = (value: unknown): value is App => value === 'store' || value === 'admin'

function parseLogin(body: unknown) {
  if (typeof body !== 'object' || body === null) return null
  const { email, password, app } = body as Record<string, unknown>
  if (typeof email !== 'string' || typeof password !== 'string' || !isApp(app)) return null
  return { email, password, app }
}

authRoutes.post('/login', limitFailedLogins, async (req, res) => {
  const input = parseLogin(req.body)
  if (!input) {
    res.status(400).json({ error: 'invalid_request' })
    return
  }
  const { user, token } = await logIn(input)
  res.cookie(SESSION_COOKIE, token, { ...sessionCookieOptions, maxAge: SESSION_LIFETIME_MS })
  res.json({ user })
})

authRoutes.post('/logout', async (req, res) => {
  const token = getSessionToken(req)
  if (token) await logOut(token)
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions)
  res.sendStatus(204)
})

authRoutes.get('/me', requireRole('customer', 'admin'), (_req, res) => {
  res.json({ user: res.locals.user })
})
