import { Router } from 'express'
import type { ProductChanges } from '../../repositories/products.ts'
import { addProductImage, removeProductImage, setMainImage } from '../../services/productImages.ts'
import { addProduct, changeProduct, getAdminProduct, getAdminProducts } from '../../services/products.ts'
import { getStockHistory, MANUAL_REASONS, recordStock } from '../../services/stock.ts'
import { readImageFile } from '../imageFile.ts'
import { getId, isId, isObject, parseOptionalText, sendInvalidRequest } from '../parse.ts'

const MAX_DESCRIPTION_LENGTH = 500
const MAX_NOTE_LENGTH = 200

/** Checks the shape only. Whether the price is allowed is the service's decision. */
function parseProductChanges(body: Record<string, unknown>): ProductChanges | null {
  const changes: ProductChanges = {}
  if (body.pricePerKg !== undefined) {
    if (typeof body.pricePerKg !== 'number') return null
    changes.pricePerKg = body.pricePerKg
  }
  for (const field of ['descriptionAr', 'descriptionEn'] as const) {
    if (body[field] === undefined) continue
    const text = parseOptionalText(body[field], MAX_DESCRIPTION_LENGTH)
    if (text === undefined) return null
    changes[field] = text
  }
  if (body.isActive !== undefined) {
    if (typeof body.isActive !== 'boolean') return null
    changes.isActive = body.isActive
  }
  return changes
}

function parseStockEntry(body: unknown) {
  if (!isObject(body)) return null
  const reason = MANUAL_REASONS.find((known) => known === body.reason)
  const note = parseOptionalText(body.note ?? null, MAX_NOTE_LENGTH)
  if (!reason || typeof body.grams !== 'number' || note === undefined) return null
  return { reason, grams: body.grams, note }
}

export const productRoutes = Router()

productRoutes.get('/', async (_req, res) => {
  res.json({ products: await getAdminProducts() })
})

productRoutes.post('/', async (req, res) => {
  const body: unknown = req.body
  if (!isObject(body) || !isId(body.categoryId) || !isId(body.variantId)) return sendInvalidRequest(res)
  const details = parseProductChanges(body)
  if (details?.pricePerKg === undefined) return sendInvalidRequest(res)
  const { categoryId, variantId } = body
  const product = await addProduct({ ...details, pricePerKg: details.pricePerKg, categoryId, variantId })
  res.status(201).json({ product })
})

productRoutes.patch('/:id', async (req, res) => {
  const id = getId(req)
  const changes = isObject(req.body) ? parseProductChanges(req.body) : null
  if (!changes || Object.keys(changes).length === 0) return sendInvalidRequest(res)
  res.json({ product: await changeProduct(id, changes) })
})

productRoutes.get('/:id/stock', async (req, res) => {
  res.json({ movements: await getStockHistory(getId(req)) })
})

productRoutes.post('/:id/stock', async (req, res) => {
  const productId = getId(req)
  const entry = parseStockEntry(req.body)
  const { user } = res.locals
  if (!entry || !user) return sendInvalidRequest(res)
  await recordStock({ ...entry, productId, userId: user.id })
  res.status(201).json({ product: await getAdminProduct(productId) })
})

// Whether it really is an image is the service's decision
productRoutes.post('/:id/images', readImageFile, async (req, res) => {
  const id = getId(req)
  const file: unknown = req.body
  if (!Buffer.isBuffer(file)) return sendInvalidRequest(res)
  await addProductImage(id, file)
  res.status(201).json({ product: await getAdminProduct(id) })
})

productRoutes.put('/:id/images/:name/main', async (req, res) => {
  const id = getId(req)
  await setMainImage(id, req.params.name)
  res.json({ product: await getAdminProduct(id) })
})

productRoutes.delete('/:id/images/:name', async (req, res) => {
  const id = getId(req)
  await removeProductImage(id, req.params.name)
  res.json({ product: await getAdminProduct(id) })
})
