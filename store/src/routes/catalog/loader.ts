import type { LoaderFunctionArgs } from 'react-router'
import { getCatalog } from '../../api/catalog.ts'
import { getSettings } from '../../api/settings.ts'

export async function catalogLoader({ request }: LoaderFunctionArgs) {
  const [catalog, settings] = await Promise.all([getCatalog(request.signal), getSettings(request.signal)])
  return { catalog, settings }
}
