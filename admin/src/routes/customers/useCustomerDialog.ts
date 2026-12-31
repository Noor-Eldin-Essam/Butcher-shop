import { useLocation, useNavigate, useParams, useRouteLoaderData } from 'react-router'
import { ApiError } from '../../api/client.ts'
import type { customersLoader } from './loader.ts'
import { CUSTOMERS_ROUTE } from './routeId.ts'

/** The customer in the address, and the way back to the list with the same search. */
export function useCustomerDialog() {
  const { id } = useParams()
  const { search } = useLocation()
  const customers = useRouteLoaderData<typeof customersLoader>(CUSTOMERS_ROUTE)?.customers
  const customer = customers?.find((candidate) => String(candidate.id) === id)
  const navigate = useNavigate()
  if (!customer) throw new ApiError('not_found')
  return { customer, close: () => void navigate(`/customers${search}`) }
}
