import express from 'express'
import { requireRole } from './middleware/auth.ts'
import { handleErrors } from './middleware/errors.ts'
import { requireJson } from './middleware/requireJson.ts'
import { adminRoutes } from './routes/admin/index.ts'
import { authRoutes } from './routes/auth.ts'
import { catalogRoutes } from './routes/catalog.ts'
import { healthRoutes } from './routes/health.ts'

export const app = express()

// Two proxies stand in front in production, Traefik then nginx. req.ip is the address that reached Traefik.
app.set('trust proxy', 2)

app.use(requireJson)
app.use(express.json())
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/store/catalog', catalogRoutes)
// Every admin route goes inside adminRoutes, behind this check
app.use('/api/admin', requireRole('admin'), adminRoutes)
app.use(handleErrors)
