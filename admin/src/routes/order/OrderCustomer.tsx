import type { Order } from '../../api/orders.ts'
import styles from './OrderCustomer.module.css'

/** Who to call and where to go. */
export function OrderCustomer({ order }: { order: Order }) {
  return (
    <section className={styles.customer}>
      <h2>العميل</h2>
      <p>
        <bdi>{order.contactName}</bdi>
      </p>
      <p>
        <a href={`tel:${order.contactPhone}`} dir="ltr">
          {order.contactPhone}
        </a>
      </p>
      <h3>العنوان</h3>
      <p className={styles.text}>
        <bdi>{order.address}</bdi>
      </p>
      {order.notes && (
        <>
          <h3>ملاحظات العميل</h3>
          <p className={styles.text}>
            <bdi>{order.notes}</bdi>
          </p>
        </>
      )}
    </section>
  )
}
