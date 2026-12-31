import type { Order } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatCount, formatDateTime } from '../../i18n/format.ts'
import styles from './OrderHeading.module.css'
import { StatusStamp } from './StatusStamp.tsx'

export function OrderHeading({ id, status, createdAt }: Pick<Order, 'id' | 'status' | 'createdAt'>) {
  const { language, texts } = useLanguage()

  return (
    <header className={styles.heading}>
      <h1>
        {texts.orderNumber} {formatCount(id, language)}
      </h1>
      <p>
        <time dateTime={createdAt}>{formatDateTime(createdAt, language)}</time>
      </p>
      {/* The page updates by itself, so screen readers are told when this changes */}
      <div role="status" className={styles.status}>
        <StatusStamp status={status} />
        <p>{texts.orderStatusTexts[status]}</p>
      </div>
    </header>
  )
}
