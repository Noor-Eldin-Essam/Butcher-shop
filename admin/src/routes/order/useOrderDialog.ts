import { useNavigate, useRouteLoaderData } from 'react-router'
import { ApiError } from '../../api/client.ts'
import type { orderLoader } from './loader.ts'
import { ORDER_ROUTE } from './routeId.ts'

/** The order under the dialog, and the way back to it. */
export function useOrderDialog() {
  const order = useRouteLoaderData<typeof orderLoader>(ORDER_ROUTE)
  const navigate = useNavigate()
  if (!order) throw new ApiError('not_found')
  return { order, close: () => void navigate(`/orders/${order.id}`) }
}
