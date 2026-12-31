import { useEffect, useRef, useState } from 'react'
import { useRevalidator } from 'react-router'
import { ApiError } from '../../api/client.ts'
import type { ApiErrorCode } from '../../api/client.ts'
import { removeProductImage, uploadProductImage } from '../../api/products.ts'

/**
 * Uploads or removes a product's image, then loads the products again and calls `onDone`.
 * Not a route action like the other forms, because an action cannot report progress.
 */
export function useImageChange(productId: number, onDone: () => void) {
  const { revalidate } = useRevalidator()
  const [progress, setProgress] = useState<number | null>(null)
  const [isRemoving, setIsRemoving] = useState(false)
  const [error, setError] = useState<ApiErrorCode>()
  const running = useRef<AbortController>(null)

  // Closing the dialog stops the upload
  useEffect(() => () => running.current?.abort(), [])

  const run = async (change: (signal: AbortSignal) => Promise<void>) => {
    const controller = new AbortController()
    running.current = controller
    setError(undefined)
    try {
      await change(controller.signal)
      await revalidate()
      if (!controller.signal.aborted) onDone()
    } catch (problem) {
      if (problem instanceof ApiError) setError(problem.code)
      // The session has ended. The page's own loader finds that out too, and goes to the login page
      else if (problem instanceof Response) await revalidate()
      else throw problem
    } finally {
      setProgress(null)
      setIsRemoving(false)
    }
  }

  return {
    /** From 0 to 1 while uploading, and null the rest of the time */
    progress,
    isRemoving,
    error,
    clearError: () => setError(undefined),
    upload: (file: File) => {
      setProgress(0)
      void run((signal) => uploadProductImage(productId, file, { onProgress: setProgress, signal }))
    },
    remove: () => {
      setIsRemoving(true)
      void run(() => removeProductImage(productId))
    },
  }
}
