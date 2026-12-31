import { Router } from 'express'
import { categoryService } from '../../services/categories.ts'
import { variantService } from '../../services/variants.ts'
import { createCatalogListRoutes } from './catalogLists.ts'
import { customerRoutes } from './customers.ts'
import { productRoutes } from './products.ts'
import { settingsRoutes } from './settings.ts'

/** Everything here is behind requireRole('admin') in app.ts. */
export const adminRoutes = Router()

adminRoutes.use('/categories', createCatalogListRoutes(categoryService))
adminRoutes.use('/variants', createCatalogListRoutes(variantService))
adminRoutes.use('/products', productRoutes)
adminRoutes.use('/customers', customerRoutes)
adminRoutes.use('/settings', settingsRoutes)
