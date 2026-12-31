import { useLoaderData } from 'react-router'
import { NotFoundRoute } from '../not-found/NotFoundRoute.tsx'
import type { orderLoader } from './loader.ts'
import { OrderPage } from './OrderPage.tsx'

export function OrderRoute() {
  const found = useLoaderData<typeof orderLoader>()
  return found ? <OrderPage key={found.order.id} {...found} /> : <NotFoundRoute />
}
