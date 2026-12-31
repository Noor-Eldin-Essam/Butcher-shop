import type { Catalog, Product } from '../../api/catalog.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getProductNames } from './names.ts'
import { ProductCard } from './ProductCard.tsx'
import styles from './ProductGrid.module.css'

export function ProductGrid({ products, catalog }: { products: Product[]; catalog: Catalog }) {
  const { language } = useLanguage()

  return (
    <ul className={styles.grid}>
      {products.map((product) => {
        const names = getProductNames(catalog, product, language)
        return (
          <li key={product.id}>
            <ProductCard
              name={names.full}
              stampText={names.category}
              imageUrl={product.imageUrl}
              description={language === 'ar' ? product.descriptionAr : product.descriptionEn}
              pricePerKg={product.pricePerKg}
              inStock={product.inStock}
            />
          </li>
        )
      })}
    </ul>
  )
}
