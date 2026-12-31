import { Router } from 'express'
import type { ListItemChanges } from '../../repositories/listRepository.ts'
import type { CatalogListService } from '../../services/catalogLists.ts'
import { getId, isId, isObject, sendInvalidRequest } from '../parse.ts'

function parseNames(body: unknown) {
  if (!isObject(body)) return null
  const { nameAr, nameEn } = body
  return typeof nameAr === 'string' && typeof nameEn === 'string' ? { nameAr, nameEn } : null
}

function parseChanges(body: unknown): ListItemChanges | null {
  if (!isObject(body)) return null
  const { nameAr, nameEn, isActive } = body
  const changes: ListItemChanges = {}
  if (nameAr !== undefined) {
    if (typeof nameAr !== 'string') return null
    changes.nameAr = nameAr
  }
  if (nameEn !== undefined) {
    if (typeof nameEn !== 'string') return null
    changes.nameEn = nameEn
  }
  if (isActive !== undefined) {
    if (typeof isActive !== 'boolean') return null
    changes.isActive = isActive
  }
  return Object.keys(changes).length > 0 ? changes : null
}

/** The same routes for categories and for variants. */
export function createCatalogListRoutes(service: CatalogListService): Router {
  const routes = Router()

  routes.get('/', async (_req, res) => {
    res.json({ items: await service.getAll() })
  })

  routes.post('/', async (req, res) => {
    const names = parseNames(req.body)
    if (!names) return sendInvalidRequest(res)
    res.status(201).json({ item: await service.add(names) })
  })

  routes.put('/order', async (req, res) => {
    const ids: unknown = isObject(req.body) ? req.body.ids : null
    if (!Array.isArray(ids) || !ids.every(isId)) return sendInvalidRequest(res)
    await service.reorder(ids)
    res.sendStatus(204)
  })

  routes.patch('/:id', async (req, res) => {
    const id = getId(req)
    const changes = parseChanges(req.body)
    if (!changes) return sendInvalidRequest(res)
    res.json({ item: await service.change(id, changes) })
  })

  return routes
}
