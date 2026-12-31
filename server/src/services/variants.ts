import { variants } from '../repositories/variants.ts'
import { createCatalogListService } from './catalogLists.ts'

export const variantService = createCatalogListService(variants)
