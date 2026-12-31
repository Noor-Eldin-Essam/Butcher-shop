import { redirect } from 'react-router'
import { getCurrentUser } from '../../api/auth.ts'
import { getPendingSummary } from '../../api/orders.ts'

/** Guards every page of the dashboard. The server checks the role again on each admin request. */
export async function dashboardLoader() {
  const user = await getCurrentUser()
  if (user.role !== 'admin') throw redirect('/login')
  return { user, pending: await getPendingSummary() }
}
