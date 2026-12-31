import { categories } from '../repositories/categories.ts'
import { createCatalogListService } from './catalogLists.ts'

export const categoryService = createCatalogListService(categories)
