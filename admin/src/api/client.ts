import { redirect } from 'react-router'

const SERVER_CODES = [
  'invalid_credentials',
  'unauthenticated',
  'forbidden',
  'too_many_attempts',
  'not_found',
  'invalid_name',
  'invalid_price',
  'invalid_weight',
  'name_taken',
  'product_exists',
  'insufficient_stock',
  'list_changed',
] as const

/**
 * `unavailable`: the server did not answer or failed. `unexpected`: it refused for a reason the app does not know.
 * `stock_unconfirmed`: the server did not answer, so a stock entry may or may not be saved.
 */
export type ApiErrorCode = (typeof SERVER_CODES)[number] | 'unavailable' | 'unexpected' | 'stock_unconfirmed'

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

function redirectToLogin() {
  const { pathname, search } = window.location
  const from = pathname + search
  return redirect(from === '/' ? '/login' : `/login?${new URLSearchParams({ from })}`)
}

/**
 * Calls the server. Use it from route loaders and actions: when the session has ended, it throws a redirect
 * to the login page, and React Router follows it.
 */
export async function request(path: string, options: { method?: 'POST' | 'PATCH' | 'PUT'; body?: unknown } = {}): Promise<unknown> {
  const { method = 'GET', body } = options
  let response: Response
  try {
    response = await fetch(`/api${path}`, {
      method,
      // The server accepts changes only as JSON, even when there is nothing to send
      ...(method !== 'GET' && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body ?? {}),
      }),
    })
  } catch {
    throw new ApiError('unavailable')
  }
  if (!response.ok) {
    const code = await readErrorCode(response)
    throw code === 'unauthenticated' ? redirectToLogin() : new ApiError(code)
  }
  return response.status === 204 ? null : response.json()
}
