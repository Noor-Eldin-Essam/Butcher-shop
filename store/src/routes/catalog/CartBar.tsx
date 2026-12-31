import type { Product } from '../../api/catalog.ts'
import { getCartLines, getItemsTotal } from '../../cart/cart.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { ScaleDial } from '../../components/ScaleDial.tsx'
import { useCart } from '../../hooks/useCart.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice, formatWeight } from '../../i18n/format.ts'
import { localizePath } from '../../i18n/language.ts'
import styles from './CartBar.module.css'

/** The scale with the whole cart on it. It stays on the screen, and is not there while the cart is empty. */
export function CartBar({ products }: { products: Product[] }) {
  const { items } = useCart()
  const { language, texts } = useLanguage()
  const lines = getCartLines(items, products)
  const grams = lines.reduce((sum, line) => sum + line.grams, 0)
  const total = getItemsTotal(lines)

  if (lines.length === 0) return null
  return (
    <aside className={styles.bar} aria-label={texts.cart}>
      <div className={styles.scale}>
        <ScaleDial grams={grams} isSmall />
      </div>
      <p>
        <strong key={grams}>{formatWeight(grams, language)}</strong>
        <span>{formatPrice(total, language)}</span>
      </p>
      <ButtonLink to={localizePath('/cart', language)}>{texts.goToCart}</ButtonLink>
    </aside>
  )
}
