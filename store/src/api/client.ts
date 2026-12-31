const SERVER_CODES = [
  'invalid_credentials',
  'unauthenticated',
  'too_many_attempts',
  'account_blocked',
  'invalid_reset_link',
  'mail_unavailable',
  'invalid_name',
  'invalid_email',
  'invalid_phone',
  'invalid_password',
  'email_taken',
  'not_found',
  'invalid_address',
  'too_many_items',
  'orders_closed',
  'payment_unavailable',
  'product_unavailable',
  'insufficient_stock',
  'price_changed',
  'too_many_pending',
  'order_changed',
  'invalid_image',
] as const

/**
 * `unavailable`: the server did not answer or failed. `unexpected`: it refused for a reason the app does not know.
 * `image_too_large`: a file over the limit, which nginx refuses before the server sees it.
 */
export type ApiErrorCode = (typeof SERVER_CODES)[number] | 'unavailable' | 'unexpected' | 'image_too_large'

export class ApiError extends Error {
  readonly code: ApiErrorCode
  /** The products it is about, when it is about some of them */
  readonly productIds: number[]

  constructor(code: ApiErrorCode, productIds: number[] = []) {
    super(code)
    this.name = 'ApiError'
    this.code = code
    this.productIds = productIds
  }
}

async function readError(response: Response): Promise<ApiError> {
  if (response.status >= 500) return new ApiError('unavailable')
  if (response.status === 413) return new ApiError('image_too_large')
  const body: unknown = await response.json().catch(() => null)
  const { error, productIds } = (typeof body === 'object' && body !== null ? body : {}) as { error?: unknown; productIds?: number[] }
  return new ApiError(SERVER_CODES.find((known) => known === error) ?? 'unexpected', productIds)
}

/** Sends `file` as it is, or `body` as JSON. */
type RequestOptions = { method?: 'POST' | 'PUT'; body?: unknown; file?: File; signal?: AbortSignal }

/** Calls the server. Throws an ApiError when it refuses, fails, or cannot be reached. */
export async function request(path: string, { method, body, file, signal }: RequestOptions = {}): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      signal,
      // The server accepts changes only as JSON or an image, even when there is nothing to send
      ...(method && {
        method,
        headers: { 'Content-Type': file ? file.type : 'application/json' },
        body: file ?? JSON.stringify(body ?? {}),
      }),
    })
  } catch {
    throw new ApiError('unavailable')
  }
  if (!response.ok) throw await readError(response)
  return response.status === 204 ? null : response.json()
}
