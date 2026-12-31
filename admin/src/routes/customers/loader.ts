import type { LoaderFunctionArgs } from 'react-router'
import { searchCustomers } from '../../api/customers.ts'

export const customersLoader = ({ request }: LoaderFunctionArgs) =>
  searchCustomers(new URL(request.url).searchParams.get('search') ?? '')
