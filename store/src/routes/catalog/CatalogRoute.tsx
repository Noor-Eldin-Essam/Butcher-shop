import { useLoaderData, useSearchParams } from 'react-router'
import { Button } from '../../components/Button.tsx'
import { ClosedNotice } from '../../components/ClosedNotice.tsx'
import { Message } from '../../components/Message.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { CartBar } from './CartBar.tsx'
import { CatalogFilters } from './CatalogFilters.tsx'
import { CatalogIntro } from './CatalogIntro.tsx'
import { filterProducts, readFilters } from './filterProducts.ts'
import type { Filters } from './filterProducts.ts'
import type { catalogLoader } from './loader.ts'
import { ProductGrid } from './ProductGrid.tsx'

export function CatalogRoute() {
  const { catalog, settings } = useLoaderData<typeof catalogLoader>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { texts } = useLanguage()
  const filters = readFilters(searchParams)
  const shown = filterProducts(catalog.products, filters)

  // Other things in the address stay, such as where the visitor came from
  const changeFilters = (changes: Partial<Filters>) => {
    const next = new URLSearchParams(searchParams)
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    setSearchParams(next, { replace: true, viewTransition: true })
  }

  if (catalog.products.length === 0) return <Message title={texts.emptyTitle} text={texts.emptyText} />

  return (
    <>
      <CatalogIntro>
        {!settings.acceptingOrders && <ClosedNotice contactPhone={settings.contactPhone} />}
      </CatalogIntro>
      <CatalogFilters catalog={catalog} filters={filters} shownCount={shown.length} onChange={changeFilters} />
      {shown.length === 0 ? (
        <Message heading="h2" title={texts.noResultsTitle} text={texts.noResultsText}>
          <Button onClick={() => changeFilters({ category: null, variant: null })}>{texts.clearFilters}</Button>
        </Message>
      ) : (
        <ProductGrid products={shown} catalog={catalog} canOrder={settings.acceptingOrders} />
      )}
      {settings.acceptingOrders && <CartBar products={catalog.products} />}
    </>
  )
}
