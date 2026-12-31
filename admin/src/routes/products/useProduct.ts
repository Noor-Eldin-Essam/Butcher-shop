import { useLocation, useNavigate, useParams, useRouteLoaderData } from 'react-router'
import { ApiError } from '../../api/client.ts'
import type { productsLoader } from './loader.ts'

export const PRODUCTS_ROUTE = 'products'

/** What the products page has already loaded, for the dialogs that open on top of it. */
export function useProductsData() {
  const data = useRouteLoaderData<typeof productsLoader>(PRODUCTS_ROUTE)
  if (!data) throw new Error('This component only works inside the products route')
  return data
}

/** The product in the address. */
export function useProduct() {
  const { id } = useParams()
  const product = useProductsData().products.find((candidate) => String(candidate.id) === id)
  if (!product) throw new ApiError('not_found')
  return product
}

/** Goes back to the list, with the same filters. */
export function useCloseDialog() {
  const navigate = useNavigate()
  const { search } = useLocation()
  return () => void navigate(`/products${search}`)
}
