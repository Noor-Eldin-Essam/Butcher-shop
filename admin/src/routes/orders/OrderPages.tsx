import type { OrderGroup } from '../../api/orders.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import styles from './OrderPages.module.css'
import { getOrdersPath } from './orderView.ts'

export function OrderPages({ group, page, hasMore }: { group: OrderGroup; page: number; hasMore: boolean }) {
  if (page === 1 && !hasMore) return null
  return (
    <nav className={styles.pages} aria-label="صفحات الأوردرات">
      {page > 1 && (
        <ButtonLink look="quiet" to={getOrdersPath(group, page - 1)}>
          الأحدث
        </ButtonLink>
      )}
      {hasMore && (
        <ButtonLink look="quiet" to={getOrdersPath(group, page + 1)}>
          الأقدم
        </ButtonLink>
      )}
    </nav>
  )
}
