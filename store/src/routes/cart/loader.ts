import type { LoaderFunctionArgs } from 'react-router'
import { getCatalog } from '../../api/catalog.ts'
import { getSettings } from '../../api/settings.ts'
import { dropUnavailable } from '../../cart/dropUnavailable.ts'

export async function cartLoader({ request }: LoaderFunctionArgs) {
  const [catalog, settings] = await Promise.all([getCatalog(request.signal), getSettings(request.signal)])
  return { catalog, settings, dropped: dropUnavailable(catalog.products) }
}
