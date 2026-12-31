import { useCallback, useEffect } from 'react'

const MARK = 'isOverPage'

const isOverPage = () => {
  const state: unknown = window.history.state
  return typeof state === 'object' && state !== null && MARK in state
}

/**
 * Lets the phone's back button close something that covers the page, instead of leaving the page behind it.
 * Takes what closes it, and returns what every other way of closing must call.
 */
export function useBackToClose(onClose: () => void): () => void {
  useEffect(() => {
    // The same address again, for the back button to take away. StrictMode runs this twice
    if (!isOverPage()) window.history.pushState({ ...window.history.state, [MARK]: true }, '')
    const close = (event: PopStateEvent) => {
      // The page stays the same, so there is nothing in this for the router
      event.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('popstate', close, { capture: true })
    return () => window.removeEventListener('popstate', close, { capture: true })
  }, [onClose])

  return useCallback(() => {
    if (isOverPage()) window.history.back()
    else onClose()
  }, [onClose])
}
