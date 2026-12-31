import { parseCookie } from 'cookie'
import type { CookieOptions, Request, RequestHandler } from 'express'
import { getSessionUser } from '../services/auth.ts'
import type { CurrentUser, Role } from '../services/auth.ts'
import { BusinessError } from '../services/errors.ts'

declare global {
  // Express declares its types in this namespace
  namespace Express {
    interface Locals {
      user?: CurrentUser
    }
  }
}

export const SESSION_COOKIE = 'session'

export const sessionCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
}

export function getSessionToken(req: Request): string | undefined {
  return parseCookie(req.headers.cookie ?? '')[SESSION_COOKIE]
}

/** Lets only this role through. The user is then in res.locals.user. */
export function requireRole(...roles: Role[]): RequestHandler {
  return async (req, res, next) => {
    const token = getSessionToken(req)
    const user = token ? await getSessionUser(token) : null
    if (!user) throw new BusinessError('unauthenticated')
    if (!roles.includes(user.role)) throw new BusinessError('forbidden')
    res.locals.user = user
    next()
  }
}
