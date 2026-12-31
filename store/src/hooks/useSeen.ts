import { useCallback, useState } from 'react'

/** Whether the element has been on the screen yet. It starts an animation when there is somebody to see it. */
export function useSeen<T extends Element>() {
  const [isSeen, setIsSeen] = useState(false)

  const ref = useCallback((element: T) => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      setIsSeen(true)
      observer.disconnect()
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return { ref, isSeen }
}
