import { randomUUID } from 'node:crypto'
import sharp from 'sharp'
import { MissingRowError } from '../repositories/errors.ts'
import { deleteImage, readImage, saveImage } from '../repositories/images.ts'
import { findProduct, replaceImageUrl } from '../repositories/products.ts'
import { BusinessError } from './errors.ts'

const MAX_SIDE = 1200
// More than the 50 megapixels of today's phones. A small file can hide a huge picture that would fill the memory
const MAX_PIXELS = 64_000_000
const URL_PREFIX = '/api/images/'
const NAME = /^[0-9a-f-]{36}\.webp$/

// sharp looks at the content, not at what the file claims to be. SVG and the rest are never even opened
sharp.block({ operation: ['VipsForeignLoad'] })
sharp.unblock({ operation: ['VipsForeignLoadJpeg', 'VipsForeignLoadPng', 'VipsForeignLoadWebp'] })

/** Small enough for a phone, the right way up, and without the location and other details that cameras add. */
async function convert(file: Buffer): Promise<Buffer> {
  try {
    return await sharp(file, { limitInputPixels: MAX_PIXELS, failOn: 'error' })
      .autoOrient()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true })
      .webp()
      .toBuffer()
  } catch {
    throw new BusinessError('invalid_image')
  }
}

/** Points the product to its new image, or to none, and only then deletes the old file. */
async function replaceImage(productId: number, imageUrl: string | null): Promise<void> {
  const oldUrl = await replaceImageUrl(productId, imageUrl)
  if (!oldUrl) return
  try {
    await deleteImage(oldUrl.slice(URL_PREFIX.length))
  } catch (error) {
    // The product is right already. What is left is a file that nothing points to
    console.error('Could not delete an old image:', error)
  }
}

export async function setProductImage(productId: number, file: Buffer): Promise<void> {
  if (!(await findProduct(productId))) throw new BusinessError('not_found')
  const image = await convert(file)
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
