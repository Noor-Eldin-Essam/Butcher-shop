export type BusinessErrorCode = 'invalid_credentials' | 'unauthenticated' | 'forbidden' | 'too_many_attempts'

/** A rule said no. middleware/errors.ts turns the code into an HTTP status, and the apps turn it into a message. */
export class BusinessError extends Error {
  readonly code: BusinessErrorCode

  constructor(code: BusinessErrorCode) {
    super(code)
    this.name = 'BusinessError'
    this.code = code
  }
}
