import { useLoaderData, useSearchParams } from 'react-router'
import { NotFoundRoute } from '../not-found/NotFoundRoute.tsx'
import { EARLIER_ATTEMPT } from './earlierAttempt.ts'
import type { orderLoader } from './loader.ts'
import { OrderPage } from './OrderPage.tsx'

export function OrderRoute() {
  const found = useLoaderData<typeof orderLoader>()
  const [searchParams] = useSearchParams()
  const isEarlier = searchParams.has(EARLIER_ATTEMPT)
  return found ? <OrderPage key={found.order.id} {...found} isFromEarlierAttempt={isEarlier} /> : <NotFoundRoute />
}
