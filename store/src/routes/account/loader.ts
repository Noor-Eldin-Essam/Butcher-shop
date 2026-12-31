import { replace } from 'react-router'
import type { LoaderFunctionArgs } from 'react-router'
import { getCurrentUser } from '../../api/auth.ts'
import { getSettings } from '../../api/settings.ts'
import { getReturnPath } from './returnPath.ts'

/** Whoever is logged in already has nothing to do on the login and register pages. */
export async function guestLoader({ request }: LoaderFunctionArgs) {
  const user = await getCurrentUser(request.signal).catch(() => null)
  if (user) throw replace(getReturnPath(request.url))
  return null
}

export const forgotPasswordLoader = ({ request }: LoaderFunctionArgs) => getSettings(request.signal)
