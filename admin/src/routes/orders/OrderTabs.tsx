import { Link } from 'react-router'
import type { OrderGroup } from '../../api/orders.ts'
import { groupNames } from '../../i18n/orders.ts'
import { getOrdersPath, ORDER_GROUPS } from './orderView.ts'
import styles from './OrderTabs.module.css'

export function OrderTabs({ current }: { current: OrderGroup }) {
  return (
    <nav className={styles.tabs} aria-label="حالة الأوردرات">
      {ORDER_GROUPS.map((group) => (
        <Link key={group} to={getOrdersPath(group)} aria-current={group === current ? 'page' : undefined}>
          {groupNames[group]}
        </Link>
      ))}
    </nav>
  )
}
