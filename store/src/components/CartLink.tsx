import { Link } from 'react-router'
import { useCart } from '../hooks/useCart.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { formatCount } from '../i18n/format.ts'
import { localizePath } from '../i18n/language.ts'
import styles from './Header.module.css'

/** The way to the cart, with how many products are in it. */
export function CartLink() {
  const { items } = useCart()
  const { language, texts } = useLanguage()

  return (
    <Link viewTransition className={styles.button} to={localizePath('/cart', language)}>
      <span>
        {texts.cart}
        {items.length > 0 && (
          <strong key={items.length} className={styles.count}>
            {formatCount(items.length, language)}
          </strong>
        )}
      </span>
    </Link>
  )
}
