const SERVER_CODES = [
  'invalid_credentials',
  'unauthenticated',
  'too_many_attempts',
  'invalid_name',
  'invalid_email',
  'invalid_phone',
  'invalid_password',
  'email_taken',
] as const

/** `unavailable`: the server did not answer or failed. `unexpected`: it refused for a reason the app does not know. */
export type ApiErrorCode = (typeof SERVER_CODES)[number] | 'unavailable' | 'unexpected'

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode) {
    super(code)
    this.name = 'ApiError'
    this.code = code
  }
}

async function readErrorCode(response: Response): Promise<ApiErrorCode> {
  if (response.status >= 500) return 'unavailable'
  const body: unknown = await response.json().catch(() => null)
  const code = typeof body === 'object' && body !== null && 'error' in body ? body.error : null
  return SERVER_CODES.find((known) => known === code) ?? 'unexpected'
}

type RequestOptions = { method?: 'POST'; body?: unknown; signal?: AbortSignal }

/** Calls the server. Throws an ApiError when it refuses, fails, or cannot be reached. */
export async function request(path: string, { method, body, signal }: RequestOptions = {}): Promise<unknown> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      signal,
      // The server accepts changes only as JSON, even when there is nothing to send
      ...(method && { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body ?? {}) }),
    })
  } catch {
    throw new ApiError('unavailable')
  }
  if (!response.ok) throw new ApiError(await readErrorCode(response))
  return response.status === 204 ? null : response.json()
}
