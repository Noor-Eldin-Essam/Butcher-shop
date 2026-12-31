import type { ShouldRevalidateFunctionArgs } from 'react-router'

/** Filters are in the address, but they work on what is already here. A form, such as logout, changes what is here. */
export function reloadUnlessFiltering({ currentUrl, nextUrl, formMethod, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  const isFiltering = !formMethod && currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search
  return !isFiltering && defaultShouldRevalidate
}
