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
  'invalid_image',
  'too_many_images',
  'invalid_phone',
  'invalid_wallet_number',
  'settings_incomplete',
  'order_changed',
  'order_paid',
  'weights_missing',
  'weight_needs_confirmation',
] as const

/**
 * `unavailable`: the server did not answer or failed. `unexpected`: it refused for a reason the app does not know.
 * `stock_unconfirmed`: the server did not answer, so a stock entry may or may not be saved.
 * `invalid_delivery_fee`: the server's `invalid_price`, on the settings page.
 * `insufficient_stock_for_weight`: the server's `insufficient_stock`, when an order is weighed.
 * `image_too_large`: a file over the limit, which nginx refuses before the server sees it.
 */
export type ApiErrorCode =
  | (typeof SERVER_CODES)[number]
  | 'unavailable'
  | 'unexpected'
  | 'stock_unconfirmed'
  | 'invalid_delivery_fee'
  | 'insufficient_stock_for_weight'
  | 'image_too_large'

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
  if (response.status === 413) return 'image_too_large'
  const body: unknown = await response.json().catch(() => null)
  const code = typeof body === 'object' && body !== null && 'error' in body ? body.error : null
  return SERVER_CODES.find((known) => known === code) ?? 'unexpected'
}

function redirectToLogin() {
  const { pathname, search } = window.location
  const from = pathname + search
  return redirect(from === '/' ? '/login' : `/login?${new URLSearchParams({ from })}`)
}

async function readAnswer(response: Response): Promise<unknown> {
  if (!response.ok) {
    const code = await readErrorCode(response)
    throw code === 'unauthenticated' ? redirectToLogin() : new ApiError(code)
  }
  return response.status === 204 ? null : response.json()
}

/**
 * Calls the server. Use it from route loaders and actions: when the session has ended, it throws a redirect
 * to the login page, and React Router follows it.
 */
export async function request(path: string, options: { method?: 'POST' | 'PATCH' | 'PUT' | 'DELETE'; body?: unknown } = {}): Promise<unknown> {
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
  return readAnswer(response)
}

export type UploadOptions = { onProgress: (fraction: number) => void; signal: AbortSignal }

/**
 * Sends a file as it is. fetch cannot tell how much was sent, so this is an XMLHttpRequest.
 * It never settles after the signal: whoever stopped it is not waiting any more.
 */
export async function upload(path: string, file: File, { onProgress, signal }: UploadOptions): Promise<unknown> {
  const response = await new Promise<Response>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', `/api${path}`)
    xhr.setRequestHeader('Content-Type', file.type)
    xhr.upload.onprogress = ({ loaded, total }) => onProgress(loaded / total)
    xhr.onload = () => resolve(new Response(xhr.responseText, { status: xhr.status }))
    xhr.onerror = () => reject(new ApiError('unavailable'))
    signal.addEventListener('abort', () => xhr.abort())
    xhr.send(file)
  })
  return readAnswer(response)
}
