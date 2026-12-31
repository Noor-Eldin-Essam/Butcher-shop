import { useLocation } from 'react-router'
import type { Customer } from '../../api/customers.ts'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { StatusBadge } from '../../components/StatusBadge.tsx'
import { formatDate } from '../../i18n/numbers.ts'
import styles from './CustomerRow.module.css'

export function CustomerRow({ customer }: { customer: Customer }) {
  const { search } = useLocation()
  const isBlocked = customer.blockedAt !== null
  const blockLabel = isBlocked ? 'فك البلوك' : 'اعمل بلوك'

  return (
    <li className={styles.row}>
      <h2 className={styles.name}>
        <bdi>{customer.name}</bdi> {isBlocked && <StatusBadge tone="danger">عليه بلوك</StatusBadge>}
      </h2>
      <p className={styles.contact}>
        {customer.phone && (
          <a href={`tel:${customer.phone}`} dir="ltr">
            {customer.phone}
          </a>
        )}
        <span dir="ltr">{customer.email}</span>
      </p>
      <p className={styles.date}>عميل من {formatDate(customer.createdAt)}</p>
      <div className={styles.action}>
        <ButtonLink
          look="quiet"
          to={`/customers/${customer.id}/reset-password${search}`}
          aria-label={`كلمة سر جديدة لـ ${customer.name}`}
        >
          كلمة سر جديدة
        </ButtonLink>
        <ButtonLink
          look="quiet"
          to={`/customers/${customer.id}/block${search}`}
          aria-label={`${blockLabel}: ${customer.name}`}
        >
          {blockLabel}
        </ButtonLink>
      </div>
    </li>
  )
}
