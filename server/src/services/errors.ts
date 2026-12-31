export type BusinessErrorCode =
  | 'invalid_credentials'
  | 'unauthenticated'
  | 'forbidden'
  | 'too_many_attempts'
  | 'not_found'
  | 'invalid_name'
  | 'invalid_price'
  | 'invalid_weight'
  | 'name_taken'
  | 'product_exists'
  | 'insufficient_stock'
  | 'list_changed'
  | 'invalid_image'
  | 'invalid_email'
  | 'invalid_phone'
  | 'invalid_password'
  | 'email_taken'

/** A rule said no. middleware/errors.ts turns the code into an HTTP status, and the apps turn it into a message. */
export class BusinessError extends Error {
  readonly code: BusinessErrorCode

  constructor(code: BusinessErrorCode) {
    super(code)
    this.name = 'BusinessError'
    this.code = code
  }
}
