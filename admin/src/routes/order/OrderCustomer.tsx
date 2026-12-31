import type { Address, Order } from '../../api/orders.ts'
import styles from './OrderCustomer.module.css'

const ADDRESS_PARTS: { part: keyof Address; label: string }[] = [
  { part: 'area', label: 'المنطقة' },
  { part: 'street', label: 'الشارع' },
  { part: 'building', label: 'رقم العمارة' },
  { part: 'floor', label: 'الدور' },
  { part: 'apartment', label: 'الشقة' },
  { part: 'landmark', label: 'علامة مميزة' },
]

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
      <dl className={styles.address}>
        {ADDRESS_PARTS.filter(({ part }) => order.address[part] !== null).map(({ part, label }) => (
          <div key={part}>
            <dt>{label}</dt>
            <dd>
              <bdi>{order.address[part]}</bdi>
            </dd>
          </div>
        ))}
      </dl>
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
