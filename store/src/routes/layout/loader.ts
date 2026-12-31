import type { LoaderFunctionArgs } from 'react-router'
import { getCurrentUser } from '../../api/auth.ts'

/** Who is logged in, for the header. When that is not known, the visitor can still look around as a guest. */
export const layoutLoader = ({ request }: LoaderFunctionArgs) => getCurrentUser(request.signal).catch(() => null)
