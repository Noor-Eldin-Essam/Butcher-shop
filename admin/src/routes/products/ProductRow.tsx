import type { Product } from '../../api/products.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { formatPrice, formatWeight } from '../../i18n/numbers.ts'
import { getProductName } from './productName.ts'
import styles from './ProductRow.module.css'
import { ProductThumbnail } from './ProductThumbnail.tsx'

const hiddenTexts = {
  product: 'مخفي',
  category: 'مخفي: النوع مخفي',
  variant: 'مخفي: التقطيعة مخفية',
}

export function ProductRow({ product, search }: { product: Product; search: string }) {
  const name = getProductName(product)

  return (
    <li className={styles.row}>
      <div className={styles.image}>
        <ProductThumbnail imageUrls={product.imageUrls} name={name} to={`/products/${product.id}/image${search}`} />
      </div>
      <h3 className={styles.name}>{product.variant.nameAr}</h3>
      <p className={styles.price}>
        <strong>{formatPrice(product.pricePerKg)}</strong> للكيلو
      </p>
      <p className={styles.stock}>
        الستوك: <strong>{formatWeight(product.stockGrams)}</strong>
      </p>
      <div className={styles.badges}>
        {product.hiddenBy && <StatusBadge tone="neutral">{hiddenTexts[product.hiddenBy]}</StatusBadge>}
        {product.stockLevel === 'out' && <StatusBadge tone="danger">خلص</StatusBadge>}
        {product.stockLevel === 'low' && <StatusBadge tone="warning">قرّب يخلص</StatusBadge>}
      </div>
      <div className={styles.actions}>
        <ButtonLink look="quiet" to={`/products/${product.id}/stock${search}`} aria-label={`ستوك ${name}`}>
          الستوك
        </ButtonLink>
        <ButtonLink look="quiet" to={`/products/${product.id}/edit${search}`} aria-label={`تعديل ${name}`}>
          تعديل
        </ButtonLink>
      </div>
    </li>
  )
}
