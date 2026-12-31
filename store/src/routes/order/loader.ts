import type { LoaderFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { getOrder } from '../../api/orders.ts'
import { getSettings } from '../../api/settings.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'

/** Null when there is no such order, or it belongs to somebody else. */
export async function orderLoader({ params, request }: LoaderFunctionArgs) {
  try {
    const [order, settings] = await Promise.all([getOrder(params.id ?? '', request.signal), getSettings(request.signal)])
    return { order, shopPhone: settings.contactPhone }
  } catch (error) {
    if (isLoggedOut(error)) throw redirectToLogin(request.url)
    if (error instanceof ApiError && error.code === 'not_found') return null
    throw error
  }
}
