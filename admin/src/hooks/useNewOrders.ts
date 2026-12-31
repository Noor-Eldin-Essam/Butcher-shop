import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useRevalidator } from 'react-router'
import { ApiError } from '../api/client.ts'
import { getSummary } from '../api/orders.ts'
import type { OrdersSummary } from '../api/orders.ts'

/**
 * Asks for new orders and receipts all the time. When something is different from `summary`, which came with the page,
 * the page loads again, and `onNewOrder` runs if there is an order that was not there before.
 */
export function useNewOrders(summary: OrdersSummary, onNewOrder: () => void) {
  const { latestId } = summary.pending
  const { revalidate } = useRevalidator()
  const [isConnected, setIsConnected] = useState(true)
  const newestSeen = useRef(latestId ?? 0)
  const isAsking = useRef(false)

  const ask = useEffectEvent(async () => {
    if (isAsking.current) return
    isAsking.current = true
    try {
      const latest = await getSummary()
      setIsConnected(true)
      if (!isConnected || JSON.stringify(latest) !== JSON.stringify(summary)) await revalidate()
    } catch (error) {
      if (error instanceof ApiError) setIsConnected(false)
      // The session has ended. Loading the page again leads to the login page
      else await revalidate()
    } finally {
      isAsking.current = false
    }
  })

  useEffect(() => {
    const ticker = new Worker(new URL('./ticker.ts', import.meta.url), { type: 'module' })
    ticker.addEventListener('message', () => void ask())
    return () => ticker.terminate()
  }, [])

  const announce = useEffectEvent(onNewOrder)
  useEffect(() => {
    if (latestId !== null && latestId > newestSeen.current) {
      newestSeen.current = latestId
      announce()
    }
  }, [latestId])

  return { isConnected }
}
