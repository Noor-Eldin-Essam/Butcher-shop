import { Router } from 'express'
import { getStoreCatalog } from '../../services/catalog.ts'

export const catalogRoutes = Router()

catalogRoutes.get('/', async (_req, res) => {
  res.json(await getStoreCatalog())
})
