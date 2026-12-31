import type { Product } from '../../api/products.ts'

/** «أنجوس مفروم» */
export const getProductName = ({ category, variant }: Product) => `${category.nameAr} ${variant.nameAr}`
