import type { RequestHandler } from 'express'
import { rateLimit } from 'express-rate-limit'
import type { Options } from 'express-rate-limit'
import { BusinessError } from '../services/errors.ts'

const refuseTooManyAttempts: RequestHandler = (_req, _res, next) => next(new BusinessError('too_many_attempts'))

/** Counts a request when it arrives, so many at the same moment cannot slip through together. */
export const limitRequests = (options: Pick<Options, 'windowMs' | 'limit'> & Partial<Options>) =>
  rateLimit({ standardHeaders: false, legacyHeaders: false, handler: refuseTooManyAttempts, ...options })
