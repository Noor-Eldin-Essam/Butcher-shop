import { randomUUID } from 'node:crypto'
import { MissingRowError } from '../repositories/errors.ts'
import { deleteImage, readImage, saveImage } from '../repositories/images.ts'
import { changeImageUrls, findProduct } from '../repositories/products.ts'
import { BusinessError } from './errors.ts'
import { deleteOldImage, toWebp } from './imageFiles.ts'

const MAX_SIDE = 1200
const MAX_IMAGES = 8
const URL_PREFIX = '/api/images/'
const NAME = /^[0-9a-f-]{36}\.webp$/

/** `change` gets the images that are there now, the one on the card first, and returns what they become. */
async function changeImages(productId: number, change: (urls: string[]) => string[]): Promise<void> {
  try {
    await changeImageUrls(productId, change)
  } catch (error) {
    throw error instanceof MissingRowError ? new BusinessError('not_found') : error
  }
}

function checkRoom(urls: string[]) {
  if (urls.length >= MAX_IMAGES) throw new BusinessError('too_many_images')
}

/** Adds an image after the others. */
export async function addProductImage(productId: number, file: Buffer): Promise<void> {
  const product = await findProduct(productId)
  if (!product) throw new BusinessError('not_found')
  // Asked again when it is saved. This one is to not work on a file that will be refused
  checkRoom(product.imageUrls)
  const image = await toWebp(file, MAX_SIDE)
  // A name is used once, so browsers can keep an image forever
  const name = `${randomUUID()}.webp`
  try {
    await saveImage(name, image)
    await changeImages(productId, (urls) => {
      checkRoom(urls)
      return [...urls, URL_PREFIX + name]
    })
  } catch (error) {
    await deleteImage(name)
    throw error
  }
}

/** The main image is the one on the product's card. */
export async function setMainImage(productId: number, name: string): Promise<void> {
  const url = URL_PREFIX + name
  await changeImages(productId, (urls) => {
    if (!urls.includes(url)) throw new BusinessError('not_found')
    return [url, ...urls.filter((other) => other !== url)]
  })
}

/** Does nothing when the product does not have it, such as the second time. */
export async function removeProductImage(productId: number, name: string): Promise<void> {
  const url = URL_PREFIX + name
  let isFound = false
  await changeImages(productId, (urls) => {
    isFound = urls.includes(url)
    return urls.filter((other) => other !== url)
  })
  if (isFound) await deleteOldImage(name)
}

export async function getImage(name: string): Promise<Buffer> {
  const image = NAME.test(name) ? await readImage(name) : null
  if (!image) throw new BusinessError('not_found')
  return image
}
