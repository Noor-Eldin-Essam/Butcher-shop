import { Router } from 'express'
import { requireRole } from '../../middleware/auth.ts'
import { addressRoutes } from './addresses.ts'
import { catalogRoutes } from './catalog.ts'
import { orderRoutes } from './orders.ts'
import { settingsRoutes } from './settings.ts'

/** Everybody may look. Ordering needs an account, and the admin may order too. */
export const storeRoutes = Router()

storeRoutes.use('/catalog', catalogRoutes)
storeRoutes.use('/settings', settingsRoutes)
storeRoutes.use('/addresses', requireRole('customer', 'admin'), addressRoutes)
storeRoutes.use('/orders', requireRole('customer', 'admin'), orderRoutes)
