import { useEffect, useRef, useState } from 'react'
import { useRevalidator } from 'react-router'
import { ApiError } from '../../api/client.ts'
import type { ApiErrorCode } from '../../api/client.ts'
import { addProductImage, removeProductImage, setMainImage } from '../../api/products.ts'
import { getImageProblem } from './imageRules.ts'

export type Upload = { number: number; count: number; fraction: number }
/** `fileName`: the picture that was refused, when it is about one */
type Problem = { code: ApiErrorCode; fileName?: string }

/** What is wrong with one file says nothing about the next one. */
const isAboutFile = (code: ApiErrorCode) => code === 'invalid_image' || code === 'image_too_large'

/**
 * Changes a product's images, and loads the products again after each change.
 * Not a route action like the other forms, because an action cannot report progress.
 */
export function useProductImages(productId: number) {
  const { revalidate } = useRevalidator()
  const [upload, setUpload] = useState<Upload | null>(null)
  const [isChanging, setIsChanging] = useState(false)
  const [problem, setProblem] = useState<Problem>()
  const running = useRef<AbortController>(null)

  // Closing the dialog stops the upload
  useEffect(() => () => running.current?.abort(), [])

  /** Returns why it was refused, if it was. */
  const save = async (change: () => Promise<void>): Promise<ApiErrorCode | undefined> => {
    try {
      await change()
    } catch (error) {
      if (error instanceof ApiError) return error.code
      // The session has ended. The page's own loader finds that out too, and goes to the login page
      if (!(error instanceof Response)) throw error
    }
    await revalidate()
    return undefined
  }

  const change = async (task: () => Promise<void>) => {
    setProblem(undefined)
    setIsChanging(true)
    const code = await save(task)
    if (code) setProblem({ code })
    setIsChanging(false)
  }

  const add = async (files: File[]) => {
    const controller = new AbortController()
    running.current = controller
    setProblem(undefined)
    for (const [index, file] of files.entries()) {
      const onProgress = (fraction: number) => setUpload({ number: index + 1, count: files.length, fraction })
      onProgress(0)
      const code =
        getImageProblem(file) ??
        (await save(() => addProductImage(productId, file, { onProgress, signal: controller.signal })))
      if (code) setProblem(isAboutFile(code) ? { code, fileName: file.name } : { code })
      if (code && !isAboutFile(code)) break
    }
    setUpload(null)
  }

  return {
    /** Null when nothing is being uploaded */
    upload,
    isBusy: upload !== null || isChanging,
    problem,
    add: (files: File[]) => void add(files),
    makeMain: (url: string) => void change(() => setMainImage(productId, url)),
    remove: (url: string) => void change(() => removeProductImage(productId, url)),
  }
}
