import type { OrderStatus } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './StatusStamp.module.css'

/** Where the order is now, stamped again every time it changes. */
export function StatusStamp({ status }: { status: OrderStatus }) {
  const { texts } = useLanguage()

  return (
    <strong key={status} className={styles.stamp}>
      {texts.orderStatuses[status]}
    </strong>
  )
}
