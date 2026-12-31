import { randomUUID } from 'node:crypto'
import { deleteImage, readImage, saveImage } from '../repositories/images.ts'
import { findCustomerOrder, findOrder } from '../repositories/orders.ts'
import type { OrderRow } from '../repositories/orders.ts'
import { BusinessError } from './errors.ts'
import { deleteOldImage, toWebp } from './imageFiles.ts'
import { attachReceipt, checkTransferDue } from './orderChanges.ts'

// A long screenshot has to stay readable
const MAX_SIDE = 2000
// Apart from the product images, which anybody can open: a receipt has the customer's name and account on it
const FOLDER = 'receipts/'

/** Keeps the picture of the customer's transfer. A new one takes the place of the one before it. */
export async function setReceipt(orderId: number, userId: number, file: Buffer): Promise<void> {
  const order = await findCustomerOrder(orderId, userId)
  if (!order) throw new BusinessError('not_found')
  // Asked again when it is saved. This one is to not work on a file that will be refused
  checkTransferDue(order)
  const image = await toWebp(file, MAX_SIDE)

  const name = `${FOLDER}${randomUUID()}.webp`
  let oldName: string | null
  try {
    await saveImage(name, image)
    oldName = await attachReceipt(orderId, userId, name)
  } catch (error) {
    await deleteImage(name)
    throw error
  }
  if (oldName) await deleteOldImage(oldName)
}

async function readReceipt(order: OrderRow | null): Promise<Buffer> {
  const image = order?.receiptFile ? await readImage(order.receiptFile) : null
  if (!image) throw new BusinessError('not_found')
  return image
}

export const getOwnReceipt = async (orderId: number, userId: number) =>
  readReceipt(await findCustomerOrder(orderId, userId))

/** Any customer's, so for the admin only. */
export const getReceipt = async (orderId: number) => readReceipt(await findOrder(orderId))
