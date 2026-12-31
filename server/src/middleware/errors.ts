import type { ErrorRequestHandler } from 'express'
import { BusinessError } from '../services/errors.ts'
import type { BusinessErrorCode } from '../services/errors.ts'

const STATUS: Record<BusinessErrorCode, number> = {
  invalid_credentials: 401,
  unauthenticated: 401,
  forbidden: 403,
  too_many_attempts: 429,
  account_blocked: 403,
  invalid_reset_link: 410,
  mail_unavailable: 409,
  not_found: 404,
  invalid_name: 400,
  invalid_price: 400,
  invalid_weight: 400,
  name_taken: 409,
  product_exists: 409,
  insufficient_stock: 409,
  list_changed: 409,
  invalid_image: 422,
  too_many_images: 409,
  invalid_email: 400,
  invalid_phone: 400,
  invalid_wallet_number: 400,
  invalid_password: 400,
  email_taken: 409,
  settings_incomplete: 409,
  invalid_address: 400,
  empty_order: 400,
  too_many_items: 400,
  orders_closed: 409,
  payment_unavailable: 409,
  product_unavailable: 409,
  price_changed: 409,
  too_many_pending: 409,
  order_changed: 409,
  order_paid: 409,
  weights_missing: 409,
  weight_needs_confirmation: 409,
}

/** The status Express gives a request it could not read, such as broken JSON or a body that is too large. */
function getClientErrorStatus(error: unknown): number | null {
  if (!(error instanceof Error) || !('status' in error)) return null
  const { status } = error
  return typeof status === 'number' && status >= 400 && status < 500 ? status : null
}

export const handleErrors: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error)
    return
  }
  if (error instanceof BusinessError) {
    res.status(STATUS[error.code]).json({ ...error.details, error: error.code })
    return
  }
  const clientErrorStatus = getClientErrorStatus(error)
  if (clientErrorStatus !== null) {
    res.status(clientErrorStatus).json({ error: 'invalid_request' })
    return
  }
  console.error('Request failed:', error)
  res.status(500).json({ error: 'internal_error' })
}
