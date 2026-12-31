import type { LoaderFunctionArgs } from 'react-router'
import { getOrders } from '../../api/orders.ts'
import { isLoggedOut, redirectToLogin } from '../requireLogin.ts'
import { readPage } from './page.ts'

export async function ordersLoader({ request }: LoaderFunctionArgs) {
  const page = readPage(new URL(request.url).searchParams)
  try {
    return { page, ...(await getOrders(page, request.signal)) }
  } catch (error) {
    if (isLoggedOut(error)) throw redirectToLogin(request.url)
    throw error
  }
}
