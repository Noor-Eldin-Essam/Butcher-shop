import type { LoaderFunctionArgs } from 'react-router'
import { getOrders } from '../../api/orders.ts'
import { readOrderView } from './orderView.ts'

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  const view = readOrderView(new URL(request.url).searchParams)
  return { ...view, ...(await getOrders(view.group, view.page)) }
}
