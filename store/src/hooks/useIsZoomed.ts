import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.visualViewport?.addEventListener('resize', onChange)
  return () => window.visualViewport?.removeEventListener('resize', onChange)
}

/** Whether two fingers have made the page larger. One finger then moves around in it. */
export const useIsZoomed = () => useSyncExternalStore(subscribe, () => (window.visualViewport?.scale ?? 1) > 1.01)
