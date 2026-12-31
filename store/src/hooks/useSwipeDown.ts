import { useRef, useState } from 'react'
import type { PointerEvent } from 'react'

/** Further than a finger slips when it only meant to touch */
const ENOUGH_PX = 90

/**
 * A finger that pulls something down, to close it. `distance` is how far it is now.
 * The element's touch-action has to leave this direction to us, or the browser takes the finger to scroll the page.
 */
export function useSwipeDown(onSwipe: () => void) {
  const startY = useRef<number | null>(null)
  const [distance, setDistance] = useState(0)

  const stop = () => {
    startY.current = null
    setDistance(0)
  }

  return {
    distance,
    handlers: {
      onPointerDown: ({ pointerType, isPrimary, clientY }: PointerEvent) => {
        // The second finger makes it a pinch
        if (pointerType === 'touch' && isPrimary) startY.current = clientY
        else stop()
      },
      onPointerMove: ({ clientY }: PointerEvent) => {
        if (startY.current !== null) setDistance(Math.max(0, clientY - startY.current))
      },
      onPointerUp: ({ clientY }: PointerEvent) => {
        const isEnough = startY.current !== null && clientY - startY.current > ENOUGH_PX
        stop()
        if (isEnough) onSwipe()
      },
      // The browser took the finger: it goes sideways, to the next photo
      onPointerCancel: stop,
    },
  }
}
