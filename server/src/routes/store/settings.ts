import { Router } from 'express'
import { getStoreSettings } from '../../services/settings.ts'

export const settingsRoutes = Router()

settingsRoutes.get('/', async (_req, res) => {
  res.json({ settings: await getStoreSettings() })
})
