import express from 'express'
import type { Response } from 'express'

/** The file is the whole body. nginx has the same limit, in the store's and the admin's nginx.conf. */
export const readImageFile = express.raw({ type: 'image/*', limit: '8mb' })

/** An image for this user only, so nothing on the way keeps a copy. */
export function sendPrivateImage(res: Response, image: Buffer): void {
  res.set('Cache-Control', 'private, no-store').type('webp').send(image)
}
