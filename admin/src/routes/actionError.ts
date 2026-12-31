import { data } from 'react-router'
import { ApiError } from '../api/client.ts'

/** What an action returns when the server refused the change, for its form to show. Other errors are bugs, and go on. */
export function toActionError(error: unknown) {
  if (!(error instanceof ApiError)) throw error
  // React Router loads the page again after an action, unless its status is an error. A refusal means the page may be
  // old, but with no server the reload would fail too, and take the form with everything typed in it
  const isServerDown = error.code === 'unavailable' || error.code === 'stock_unconfirmed'
  return data({ error: error.code }, { status: isServerDown ? 503 : 200 })
}
