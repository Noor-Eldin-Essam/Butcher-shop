import { Outlet, useLoaderData } from 'react-router'
import { PageHeader } from '../../components/PageHeader.tsx'
import { CatalogList } from './CatalogList.tsx'
import styles from './CatalogListsRoute.module.css'
import type { catalogListsLoader } from './loader.ts'

export function CatalogListsRoute() {
  const { categories, variants } = useLoaderData<typeof catalogListsLoader>()

  return (
    <>
      <PageHeader title="الأنواع والتقطيعات" />
      <p className={styles.intro}>العميل بيشوفهم بنفس الترتيب ده. لو أخفيت واحد، كل أصنافه بتختفي من المتجر وما بتتمسحش.</p>
      <div className={styles.lists}>
        <CatalogList list="categories" items={categories} />
        <CatalogList list="variants" items={variants} />
      </div>
      <Outlet />
    </>
  )
}
