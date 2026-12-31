import express from 'express'
import { requireRole } from './middleware/auth.ts'
import { handleErrors } from './middleware/errors.ts'
import { requireJson } from './middleware/requireJson.ts'
import { authRoutes } from './routes/auth.ts'
import { healthRoutes } from './routes/health.ts'

export const app = express()

// Two proxies stand in front in production, Traefik then nginx. req.ip is the address that reached Traefik.
app.set('trust proxy', 2)

app.use(requireJson)
app.use(express.json())
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
// Every admin route goes after this line
app.use('/api/admin', requireRole('admin'))
app.use(handleErrors)
