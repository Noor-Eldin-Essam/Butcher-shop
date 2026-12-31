import type { OrderItem } from '../../api/orders.ts'
import { formatPrice, formatWeight } from '../../i18n/numbers.ts'
import styles from './OrderItems.module.css'

export function OrderItems({ items }: { items: OrderItem[] }) {
  return (
    <ul className={styles.items}>
      {items.map((item) => (
        <li key={item.id}>
          <strong>{item.name}</strong>
          <strong className={styles.total}>{formatPrice(item.lineTotal)}</strong>
          <span className={styles.details}>
            {item.actualGrams === null
              ? `المطلوب ${formatWeight(item.requestedGrams)}`
              : `الفعلي ${formatWeight(item.actualGrams)}، والمطلوب ${formatWeight(item.requestedGrams)}`}
            {` · ${formatPrice(item.pricePerKg)} للكيلو`}
          </span>
        </li>
      ))}
    </ul>
  )
}
