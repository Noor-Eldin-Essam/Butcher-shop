import type { LoaderFunctionArgs, ShouldRevalidateFunctionArgs } from 'react-router'
import { getCatalog } from '../../api/catalog.ts'

export const catalogLoader = ({ request }: LoaderFunctionArgs) => getCatalog(request.signal)

/** Filters are in the address, but they work on the catalog that is already here. */
export const shouldReloadCatalog = ({ currentUrl, nextUrl, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) =>
  currentUrl.search === nextUrl.search && defaultShouldRevalidate
