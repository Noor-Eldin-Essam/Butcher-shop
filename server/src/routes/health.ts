import { Router } from 'express'
import { isDatabaseAvailable } from '../services/health.ts'

export const healthRoutes = Router()

healthRoutes.get('/', async (_req, res) => {
  if (await isDatabaseAvailable()) {
    res.json({ status: 'ok', database: 'ok' })
  } else {
    res.status(503).json({ status: 'error', database: 'unavailable' })
  }
})
