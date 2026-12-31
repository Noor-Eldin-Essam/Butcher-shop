import type { LoaderFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { getOrder } from '../../api/orders.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'

/** Null when there is no such order, or it belongs to somebody else. */
export async function orderLoader({ params, request }: LoaderFunctionArgs) {
  try {
    return await getOrder(params.id ?? '', request.signal)
  } catch (error) {
    if (isLoggedOut(error)) throw redirectToLogin(request.url)
    if (error instanceof ApiError && error.code === 'not_found') return null
    throw error
  }
}
