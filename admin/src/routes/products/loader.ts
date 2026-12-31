import type { LoaderFunctionArgs } from 'react-router'
import { getList } from '../../api/catalogLists.ts'
import { getProducts, getStockMovements } from '../../api/products.ts'

export async function productsLoader() {
  const [products, categories, variants] = await Promise.all([getProducts(), getList('categories'), getList('variants')])
  return { products, categories, variants }
}

export function stockLoader({ params }: LoaderFunctionArgs) {
  return getStockMovements(Number(params.id))
}
