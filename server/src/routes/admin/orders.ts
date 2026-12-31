import { Router } from 'express'
import type { ActualWeights, OrderStatus } from '../../services/orderChanges.ts'
import {
  cancelAdminOrder,
  getOrder,
  getOrderPage,
  getSummary,
  moveAdminOrder,
  ORDER_GROUPS,
  payAdminOrder,
  weighAdminOrder,
} from '../../services/adminOrders.ts'
import { getReceipt } from '../../services/receipts.ts'
import { getUserId } from '../currentUser.ts'
import { sendPrivateImage } from '../imageFile.ts'
import { getId, isId, isObject, parsePage, sendInvalidRequest } from '../parse.ts'

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled']

function parseMove(body: unknown) {
  if (!isObject(body)) return null
  const from = STATUSES.find((known) => known === body.from)
  const to = STATUSES.find((known) => known === body.to)
  return from && to ? { from, to } : null
}

function parseWeights(body: unknown): ActualWeights | null {
  if (!isObject(body) || !Array.isArray(body.weights) || typeof body.isConfirmed !== 'boolean') return null
  const weights = body.weights.flatMap((weight: unknown) =>
    isObject(weight) && isId(weight.itemId) && typeof weight.grams === 'number'
      ? { itemId: weight.itemId, grams: weight.grams }
      : [],
  )
  return weights.length === body.weights.length ? { weights, isConfirmed: body.isConfirmed } : null
}

export const orderRoutes = Router()

orderRoutes.get('/', async (req, res) => {
  const group = ORDER_GROUPS.find((known) => known === (req.query.group ?? 'new'))
  const page = parsePage(req.query.page)
  if (!group || page === null) return sendInvalidRequest(res)
  res.json(await getOrderPage(group, page))
})

// The admin app asks for this all day, to notice new orders and receipts
orderRoutes.get('/summary', async (_req, res) => {
  res.json(await getSummary())
})

orderRoutes.get('/:id', async (req, res) => {
  res.json({ order: await getOrder(getId(req)) })
})

orderRoutes.get('/:id/receipt', async (req, res) => {
  sendPrivateImage(res, await getReceipt(getId(req)))
})

orderRoutes.post('/:id/status', async (req, res) => {
  const id = getId(req)
  const move = parseMove(req.body)
  if (!move) return sendInvalidRequest(res)
  res.json({ order: await moveAdminOrder(id, getUserId(res), move) })
})

orderRoutes.put('/:id/weights', async (req, res) => {
  const id = getId(req)
  const input = parseWeights(req.body)
  if (!input) return sendInvalidRequest(res)
  res.json({ order: await weighAdminOrder(id, getUserId(res), input) })
})

orderRoutes.post('/:id/paid', async (req, res) => {
  res.json({ order: await payAdminOrder(getId(req), getUserId(res)) })
})

orderRoutes.post('/:id/cancel', async (req, res) => {
  res.json({ order: await cancelAdminOrder(getId(req), getUserId(res)) })
})
