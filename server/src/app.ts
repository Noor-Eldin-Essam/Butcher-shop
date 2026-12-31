import express from 'express'
import { requireRole } from './middleware/auth.ts'
import { handleErrors } from './middleware/errors.ts'
import { requireJsonOrImage } from './middleware/requireJsonOrImage.ts'
import { adminRoutes } from './routes/admin/index.ts'
import { authRoutes } from './routes/auth.ts'
import { healthRoutes } from './routes/health.ts'
import { imageRoutes } from './routes/images.ts'
import { storeRoutes } from './routes/store/index.ts'

export const app = express()

app.disable('x-powered-by')

// Two proxies stand in front in production, Traefik then nginx. req.ip is the address that reached Traefik.
app.set('trust proxy', 2)

app.use(requireJsonOrImage)
app.use(express.json())
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/store', storeRoutes)
app.use('/api/images', imageRoutes)
// Every admin route goes inside adminRoutes, behind this check
app.use('/api/admin', requireRole('admin'), adminRoutes)
app.use(handleErrors)
