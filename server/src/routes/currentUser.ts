import type { Response } from 'express'
import { BusinessError } from '../services/errors.ts'

/** Whoever sent the request, on routes behind requireRole. */
export function getUserId(res: Response): number {
  const { user } = res.locals
  if (!user) throw new BusinessError('unauthenticated')
  return user.id
}
