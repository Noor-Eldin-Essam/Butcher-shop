import type { StockMovement } from '../../api/products.ts'
import { formatCount, formatDateTime, formatWeightChange } from '../../i18n/numbers.ts'
import styles from './StockHistory.module.css'

const reasonNames: Record<StockMovement['reason'], string> = {
  purchase: 'دخل ستوك',
  waste: 'هالك',
  adjustment: 'جرد',
  sale: 'بيع',
  cancellation: 'أوردر اتلغى',
}

export function StockHistory({ movements }: { movements: StockMovement[] }) {
  return (
    <section className={styles.history}>
      <h2>آخر الحركات</h2>
      {movements.length === 0 && <p className={styles.details}>لسه مفيش حركات. أول ستوك هتسجّله هيظهر هنا.</p>}
      <ol>
        {movements.map((movement) => (
          <li key={movement.id}>
            <span>{reasonNames[movement.reason]}</span>
            <strong className={movement.changeGrams < 0 ? styles.out : undefined}>
              {formatWeightChange(movement.changeGrams)}
            </strong>
            <span className={styles.details}>
              <time dateTime={movement.createdAt}>{formatDateTime(movement.createdAt)}</time>
              {movement.orderId && ` · أوردر ${formatCount(movement.orderId)}`}
              {movement.userName && ` · ${movement.userName}`}
              {movement.note && ` · ${movement.note}`}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
