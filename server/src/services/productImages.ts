import { randomUUID } from 'node:crypto'
import { MissingRowError } from '../repositories/errors.ts'
import { deleteImage, readImage, saveImage } from '../repositories/images.ts'
import { findProduct, replaceImageUrl } from '../repositories/products.ts'
import { BusinessError } from './errors.ts'
import { deleteOldImage, toWebp } from './imageFiles.ts'

const MAX_SIDE = 1200
const URL_PREFIX = '/api/images/'
const NAME = /^[0-9a-f-]{36}\.webp$/

/** Points the product to its new image, or to none, and only then deletes the old file. */
async function replaceImage(productId: number, imageUrl: string | null): Promise<void> {
  const oldUrl = await replaceImageUrl(productId, imageUrl)
  if (oldUrl) await deleteOldImage(oldUrl.slice(URL_PREFIX.length))
}

export async function setProductImage(productId: number, file: Buffer): Promise<void> {
  if (!(await findProduct(productId))) throw new BusinessError('not_found')
  const image = await toWebp(file, MAX_SIDE)
  // A new name every time, so browsers can keep an image forever and still show a new one at once
  const name = `${randomUUID()}.webp`
  try {
    await saveImage(name, image)
    await replaceImage(productId, URL_PREFIX + name)
  } catch (error) {
    await deleteImage(name)
    throw error
  }
}

export async function removeProductImage(productId: number): Promise<void> {
  try {
    await replaceImage(productId, null)
  } catch (error) {
    throw error instanceof MissingRowError ? new BusinessError('not_found') : error
  }
}

export async function getImage(name: string): Promise<Buffer> {
  const image = NAME.test(name) ? await readImage(name) : null
  if (!image) throw new BusinessError('not_found')
  return image
}
