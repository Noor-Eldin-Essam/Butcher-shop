import { Router } from 'express'
import { limitRequests } from '../../middleware/limits.ts'
import {
  cancelCustomerOrder,
  getCustomerOrder,
  getCustomerOrders,
  placeOrder,
} from '../../services/orders.ts'
import type { OrderRequest } from '../../services/orders.ts'
import { getOwnReceipt, setReceipt } from '../../services/receipts.ts'
import { PAYMENT_METHODS } from '../../services/settings.ts'
import { getUserId } from '../currentUser.ts'
import { readImageFile, sendPrivateImage } from '../imageFile.ts'
import { getId, isId, isObject, parseOptionalText, parsePage, sendInvalidRequest } from '../parse.ts'

const UUID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i
// The store's AddressFields.tsx has the same
const ADDRESS_LENGTHS = { area: 80, street: 300, building: 30, floor: 30, apartment: 30, landmark: 150 }
const MAX_NOTES_LENGTH = 300

/** Each product once, because two lines for the same one would each look like they fit in the stock. */
function parseItems(value: unknown): OrderRequest['items'] | null {
  if (!Array.isArray(value)) return null
  const items = value.flatMap((item: unknown) =>
    isObject(item) && isId(item.productId) && typeof item.grams === 'number'
      ? { productId: item.productId, grams: item.grams }
      : [],
  )
  const isUnique = new Set(items.map(({ productId }) => productId)).size === value.length
  return isUnique ? items : null
}

function parseAddress(value: unknown): OrderRequest['address'] | null {
  if (!isObject(value)) return null
  const part = (name: keyof typeof ADDRESS_LENGTHS) => parseOptionalText(value[name] ?? null, ADDRESS_LENGTHS[name])
  const [area, street, building] = [part('area'), part('street'), part('building')]
  const [floor, apartment, landmark] = [part('floor'), part('apartment'), part('landmark')]
  if (area === undefined || street === undefined || building === undefined) return null
  if (floor === undefined || apartment === undefined || landmark === undefined) return null
  return { area, street, building, floor, apartment, landmark }
}

/** Checks the shape only. Any price in the body other than the expected total is left out. */
function parseOrder(body: unknown): Omit<OrderRequest, 'userId'> | null {
  if (!isObject(body)) return null
  const { requestId, contactName, contactPhone, expectedTotal } = body
  const items = parseItems(body.items)
  const address = parseAddress(body.address)
  const notes = parseOptionalText(body.notes ?? null, MAX_NOTES_LENGTH)
  const paymentMethod = PAYMENT_METHODS.find((known) => known === body.paymentMethod)
  if (typeof requestId !== 'string' || !UUID.test(requestId) || !items || !paymentMethod) return null
  if (typeof contactName !== 'string' || typeof contactPhone !== 'string' || typeof expectedTotal !== 'number') return null
  if (!address || notes === undefined) return null
  return { requestId, items, contactName, contactPhone, address, notes, paymentMethod, expectedTotal }
}

// Each picture is work for the server, also one that is refused
const limitReceipts = limitRequests({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  keyGenerator: (_req, res) => String(getUserId(res)),
})

export const orderRoutes = Router()

orderRoutes.post('/', async (req, res) => {
  const order = parseOrder(req.body)
  if (!order) return sendInvalidRequest(res)
  const placed = await placeOrder({ ...order, userId: getUserId(res) })
  res.status(placed.isNew ? 201 : 200).json(placed)
})

orderRoutes.get('/', async (req, res) => {
  const page = parsePage(req.query.page)
  if (page === null) return sendInvalidRequest(res)
  res.json(await getCustomerOrders(getUserId(res), page))
})

orderRoutes.post('/:id/cancel', async (req, res) => {
  res.json({ order: await cancelCustomerOrder(getId(req), getUserId(res)) })
})

orderRoutes.put('/:id/receipt', limitReceipts)
orderRoutes.put('/:id/receipt', readImageFile, async (req, res) => {
  const [id, userId] = [getId(req), getUserId(res)]
  const file: unknown = req.body
  if (!Buffer.isBuffer(file)) return sendInvalidRequest(res)
  await setReceipt(id, userId, file)
  res.json({ order: await getCustomerOrder(id, userId) })
})

orderRoutes.get('/:id/receipt', async (req, res) => {
  sendPrivateImage(res, await getOwnReceipt(getId(req), getUserId(res)))
})

orderRoutes.get('/:id', async (req, res) => {
  res.json({ order: await getCustomerOrder(getId(req), getUserId(res)) })
})
