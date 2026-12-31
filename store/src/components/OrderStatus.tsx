import type { OrderStatus as Status } from '../api/orders.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './OrderStatus.module.css'

export function OrderStatus({ status }: { status: Status }) {
  const { texts } = useLanguage()
  return <strong className={styles.status}>{texts.orderStatuses[status]}</strong>
}
