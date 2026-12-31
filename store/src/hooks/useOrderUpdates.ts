import { useEffect, useEffectEvent } from 'react'
import { useRevalidator } from 'react-router'
import { getOrder } from '../api/orders.ts'
import type { OrderDetails } from '../api/orders.ts'

const EVERY_MS = 30_000

/** Loads the page again when the order changes in the shop. Asks only while somebody looks, until the order is over. */
export function useOrderUpdates(order: OrderDetails) {
  const { revalidate } = useRevalidator()
  const isOver = order.status === 'delivered' || order.status === 'cancelled'

  const check = useEffectEvent(async (signal: AbortSignal) => {
    if (document.visibilityState !== 'visible') return
    // With no answer, what is on the page stays, and the next time may work
    const latest = await getOrder(String(order.id), signal).catch(() => null)
    if (latest && !signal.aborted && JSON.stringify(latest) !== JSON.stringify(order)) await revalidate()
  })

  useEffect(() => {
    if (isOver) return
    const controller = new AbortController()
    const { signal } = controller
    const timer = setInterval(() => void check(signal), EVERY_MS)
    // Back from another app or tab: what is here may be old
    document.addEventListener('visibilitychange', () => void check(signal), { signal })
    return () => {
      clearInterval(timer)
      controller.abort()
    }
  }, [isOver])
}
