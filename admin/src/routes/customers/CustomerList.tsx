import type { Customer } from '../../api/customers.ts'
import styles from './CustomerList.module.css'
import { CustomerRow } from './CustomerRow.tsx'

export function CustomerList({ customers, hasMore }: { customers: Customer[]; hasMore: boolean }) {
  return (
    <>
      <ul className={styles.list}>
        {customers.map((customer) => (
          <CustomerRow key={customer.id} customer={customer} />
        ))}
      </ul>
      {hasMore && <p className={styles.more}>دول الأحدث بس. دوّر بالاسم أو الموبايل عشان تلاقي الباقي.</p>}
    </>
  )
}
