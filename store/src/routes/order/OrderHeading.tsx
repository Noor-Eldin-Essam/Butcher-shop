import type { Order } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatCount, formatDateTime } from '../../i18n/format.ts'
import styles from './OrderHeading.module.css'

export function OrderHeading({ id, status, createdAt }: Pick<Order, 'id' | 'status' | 'createdAt'>) {
  const { language, texts } = useLanguage()

  return (
    <header className={styles.heading}>
      <h1>
        {texts.orderNumber} {formatCount(id, language)}
      </h1>
      <p>
        <strong className={styles.status}>{texts.orderStatuses[status]}</strong>{' '}
        <time dateTime={createdAt}>{formatDateTime(createdAt, language)}</time>
      </p>
      {status === 'pending' && <p>{texts.pendingText}</p>}
    </header>
  )
}
