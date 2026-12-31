import type { Request, Response } from 'express'
import { BusinessError } from '../services/errors.ts'

const MAX_INT = 2_147_483_647

export const isId = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= MAX_INT

/** The id in the address. One that cannot exist gets the same answer as one that does not. */
export function getId(req: Request<{ id: string }>): number {
  const id = /^\d{1,10}$/.test(req.params.id) ? Number(req.params.id) : null
  if (!isId(id)) throw new BusinessError('not_found')
  return id
}

export const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/** Optional text: trimmed, and null when empty. Undefined when it is not text, is too long, or cannot be stored. */
export function parseOptionalText(value: unknown, maxLength: number): string | null | undefined {
  if (value === null) return null
  if (typeof value !== 'string' || value.includes('\0')) return undefined
  const text = value.trim()
  return text.length > maxLength ? undefined : text || null
}

export function sendInvalidRequest(res: Response): void {
  res.status(400).json({ error: 'invalid_request' })
}

const MAX_PAGE = 10_000

/** The page of a list, from the address. The first one when it does not say, and null when it is not a page. */
export function parsePage(value: unknown): number | null {
  const page = Number(value ?? 1)
  return Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : null
}
