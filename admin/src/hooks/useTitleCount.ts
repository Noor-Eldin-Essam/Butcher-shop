import { useEffect } from 'react'

const TITLE = 'لوحة إدارة كيلو وربع'

/** Shows the number in the browser's tab, so it is seen from other tabs too. */
export function useTitleCount(count: number) {
  useEffect(() => {
    document.title = count > 0 ? `(${count}) ${TITLE}` : TITLE
    return () => {
      document.title = TITLE
    }
  }, [count])
}
