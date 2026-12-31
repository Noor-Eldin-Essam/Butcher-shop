import { Link } from 'react-router'
import type { Order } from '../../api/orders.ts'
import { OrderStatus } from '../../components/OrderStatus.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatCount, formatDateTime, formatPrice } from '../../i18n/format.ts'
import { localizePath } from '../../i18n/language.ts'
import { getOrderItemName } from '../../i18n/names.ts'
import styles from './OrderCard.module.css'

export function OrderCard({ order }: { order: Order }) {
  const { language, texts } = useLanguage()
  const names = order.items.map((item) => getOrderItemName(item, language))

  return (
    <li>
      <Link viewTransition to={localizePath(`/orders/${order.id}`, language)} className={styles.card}>
        <span className={styles.line}>
          <strong>
            {texts.orderNumber} {formatCount(order.id, language)}
          </strong>
          <strong className={styles.total}>{formatPrice(order.total, language)}</strong>
        </span>
        <span>{names.join(texts.listSeparator)}</span>
        <span className={styles.line}>
          <time dateTime={order.createdAt}>{formatDateTime(order.createdAt, language)}</time>
          <OrderStatus status={order.status} />
        </span>
      </Link>
    </li>
  )
}
