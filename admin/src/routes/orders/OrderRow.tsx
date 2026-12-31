import { Link } from 'react-router'
import type { OrderSummary } from '../../api/orders.ts'
import { OrderStatusBadge } from '../../components/OrderStatusBadge.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { formatCount, formatDateTime, formatPrice } from '../../i18n/numbers.ts'
import { hasNewReceipt, isWaitingForTransfer, needsRefund } from '../order/payment.ts'
import styles from './OrderRow.module.css'

export function OrderRow({ order }: { order: OrderSummary }) {
  return (
    <li className={styles.row} data-status={order.status}>
      <Link viewTransition to={`/orders/${order.id}`} className={styles.link}>
        <span className={styles.title}>
          <strong>أوردر {formatCount(order.id)}</strong> · <bdi>{order.contactName}</bdi>
        </span>
        <strong className={styles.total}>{formatPrice(order.total)}</strong>
        <span className={styles.details}>
          <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time> · عدد الأصناف{' '}
          {formatCount(order.itemCount)}
        </span>
        <span className={styles.badges}>
          <OrderStatusBadge status={order.status} />
          {isWaitingForTransfer(order) && (
            <StatusBadge tone="warning">{hasNewReceipt(order) ? 'راجع الإيصال' : 'مستني التحويل'}</StatusBadge>
          )}
          {needsRefund(order) && <StatusBadge tone="danger">رجّع الفلوس</StatusBadge>}
        </span>
      </Link>
    </li>
  )
}
