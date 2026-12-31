import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useRevalidator } from 'react-router'
import { ApiError } from '../api/client.ts'
import { getPendingSummary } from '../api/orders.ts'
import type { PendingSummary } from '../api/orders.ts'

/**
 * Asks for new orders all the time. When something is different from `pending`, which came with the page, the page
 * loads again, and `onNewOrder` runs if there is an order that was not there before.
 */
export function useNewOrders(pending: PendingSummary, onNewOrder: () => void) {
  const { revalidate } = useRevalidator()
  const [isConnected, setIsConnected] = useState(true)
  const newestSeen = useRef(pending.latestId ?? 0)
  const isAsking = useRef(false)

  const ask = useEffectEvent(async () => {
    if (isAsking.current) return
    isAsking.current = true
    try {
      const { count, latestId } = await getPendingSummary()
      setIsConnected(true)
      if (!isConnected || count !== pending.count || latestId !== pending.latestId) await revalidate()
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
    const latestId = pending.latestId ?? 0
    if (latestId > newestSeen.current) {
      newestSeen.current = latestId
      announce()
    }
  }, [pending.latestId])

  return { isConnected }
}
