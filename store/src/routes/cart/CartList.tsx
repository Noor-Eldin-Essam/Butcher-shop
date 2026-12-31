import type { Catalog } from '../../api/catalog.ts'
import type { CartLine } from '../../cart/cart.ts'
import { WeightPicker } from '../../components/WeightPicker.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice } from '../../i18n/format.ts'
import { getProductNames } from '../../i18n/names.ts'
import styles from './CartList.module.css'

type CartListProps = {
  lines: CartLine[]
  catalog: Catalog
  onChange: (productId: number, grams: number) => void
  onRemove: (productId: number) => void
}

export function CartList({ lines, catalog, onChange, onRemove }: CartListProps) {
  const { language, texts } = useLanguage()

  return (
    <ul className={styles.list}>
      {lines.map(({ product, grams, total }) => {
        const name = getProductNames(catalog, product, language).full
        return (
          <li key={product.id}>
            <div>
              <h2>{name}</h2>
              <p className={styles.perKilo}>
                {formatPrice(product.pricePerKg, language)} {texts.perKilo}
              </p>
            </div>
            <strong className={styles.total}>{formatPrice(total, language)}</strong>
            <WeightPicker productName={name} grams={grams} onChange={(changed) => onChange(product.id, changed)} />
            <button
              type="button"
              className={styles.remove}
              aria-label={`${texts.remove}: ${name}`}
              onClick={() => onRemove(product.id)}
            >
              {texts.remove}
            </button>
          </li>
        )
      })}
    </ul>
  )
}
