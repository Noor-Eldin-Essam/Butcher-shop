export type BusinessErrorCode =
  | 'invalid_credentials'
  | 'unauthenticated'
  | 'forbidden'
  | 'too_many_attempts'
  | 'account_blocked'
  | 'invalid_reset_link'
  | 'mail_unavailable'
  | 'not_found'
  | 'invalid_name'
  | 'invalid_price'
  | 'invalid_weight'
  | 'name_taken'
  | 'product_exists'
  | 'insufficient_stock'
  | 'list_changed'
  | 'invalid_image'
  | 'too_many_images'
  | 'invalid_email'
  | 'invalid_phone'
  | 'invalid_wallet_number'
  | 'invalid_password'
  | 'email_taken'
  | 'settings_incomplete'
  | 'invalid_address'
  | 'empty_order'
  | 'too_many_items'
  | 'orders_closed'
  | 'payment_unavailable'
  | 'product_unavailable'
  | 'price_changed'
  | 'too_many_pending'
  | 'order_changed'
  | 'order_paid'
  | 'weights_missing'
  | 'weight_needs_confirmation'

/** A rule said no. middleware/errors.ts turns the code into an HTTP status, and the apps turn it into a message. */
export class BusinessError extends Error {
  readonly code: BusinessErrorCode
  /** Sent to the app beside the code, such as which products ran out */
  readonly details: Record<string, unknown>

  constructor(code: BusinessErrorCode, details: Record<string, unknown> = {}) {
    super(code)
    this.name = 'BusinessError'
    this.code = code
    this.details = details
  }
}
