import type { ApiErrorCode } from '../../api/client.ts'

/** The server checks the content itself. This only saves the owner from uploading something it will refuse. */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
/** The server has the same limit. */
export const MAX_IMAGES = 8
const MAX_BYTES = 8 * 1024 * 1024

export function getImageProblem({ type, size }: { type: string; size: number }): ApiErrorCode | undefined {
  if (!IMAGE_TYPES.includes(type) || size === 0) return 'invalid_image'
  return size > MAX_BYTES ? 'image_too_large' : undefined
}
