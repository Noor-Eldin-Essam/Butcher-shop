import type { ProductGroup } from './filterProducts.ts'
import styles from './ProductGroupList.module.css'
import { ProductRow } from './ProductRow.tsx'

/** One category as a board of prices, with its cuts under it. */
export function ProductGroupList({ group, search }: { group: ProductGroup; search: string }) {
  const headingId = `category-${group.id}`

  return (
    <section className={styles.board} aria-labelledby={headingId}>
      <h2 id={headingId}>{group.nameAr}</h2>
      <ul>
        {group.products.map((product) => (
          <ProductRow key={product.id} product={product} search={search} />
        ))}
      </ul>
    </section>
  )
}
