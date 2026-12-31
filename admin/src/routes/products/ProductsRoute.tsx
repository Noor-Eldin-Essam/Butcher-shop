import { Outlet, useLoaderData, useSearchParams } from 'react-router'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { Message } from '../../components/Message.tsx'
import { PageHeader } from '../../components/PageHeader.tsx'
import { filterProducts, groupByCategory } from './filterProducts.ts'
import type { productsLoader } from './loader.ts'
import { ProductFilters } from './ProductFilters.tsx'
import { ProductGroupList } from './ProductGroupList.tsx'

export function ProductsRoute() {
  const { products, categories, variants } = useLoaderData<typeof productsLoader>()
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.size > 0 ? `?${searchParams}` : ''
  const filters = { category: searchParams.get('category'), variant: searchParams.get('variant') }
  const shown = filterProducts(products, filters.category, filters.variant)

  const setFilter = (name: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    setSearchParams(next, { replace: true })
  }

  if (categories.length === 0 || variants.length === 0) {
    return (
      <Message
        title="ابدأ بالأنواع والتقطيعات"
        text="الصنف بيتكوّن من نوع لحمة وتقطيعة، زي «أنجوس مفروم». ضيف واحد من كل قايمة على الأقل، وبعدها ارجع هنا."
      >
        <ButtonLink to="/catalog-lists">ضيف الأنواع والتقطيعات</ButtonLink>
      </Message>
    )
  }

  return (
    <>
      <PageHeader title="الأصناف">
        <ButtonLink to={`/products/new${search}`}>ضيف صنف</ButtonLink>
      </PageHeader>
      {products.length === 0 ? (
        <Message title="لسه مفيش أصناف" text="ضيف أول صنف: اختار النوع والتقطيعة، واكتب سعر الكيلو." />
      ) : (
        <>
          <ProductFilters categories={categories} variants={variants} values={filters} onChange={setFilter} />
          {shown.length === 0 && <Message title="مفيش أصناف بالاختيار ده" text="غيّر النوع أو التقطيعة من فوق." />}
          {groupByCategory(shown).map((group) => (
            <ProductGroupList key={group.id} group={group} search={search} />
          ))}
        </>
      )}
      <Outlet />
    </>
  )
}
