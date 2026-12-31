import { data } from 'react-router'
import type { ActionFunctionArgs } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { cancelOrder } from '../../api/orders.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'

/** The only thing a customer does to an order is to cancel it. */
export async function cancelOrderAction({ request, params }: ActionFunctionArgs) {
  try {
    await cancelOrder(params.id ?? '')
    return null
  } catch (error) {
    if (isLoggedOut(error)) return redirectToLogin(request.url)
    if (!(error instanceof ApiError)) throw error
    // The page loads again after a refusal, to show what the order is now. With no server that would fail too
    return data({ error: error.code }, { status: error.code === 'unavailable' ? 503 : 200 })
  }
}
