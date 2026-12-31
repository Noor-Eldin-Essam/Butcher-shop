import type { Catalog, Product } from '../../api/catalog.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getProductNames } from '../../i18n/names.ts'
import { AddToCart } from './AddToCart.tsx'
import { ProductCard } from './ProductCard.tsx'
import styles from './ProductGrid.module.css'

export function ProductGrid({ products, catalog, canOrder }: { products: Product[]; catalog: Catalog; canOrder: boolean }) {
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
            >
              {canOrder && product.inStock && (
                <AddToCart productId={product.id} name={names.full} pricePerKg={product.pricePerKg} />
              )}
            </ProductCard>
          </li>
        )
      })}
    </ul>
  )
}
