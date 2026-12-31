import type { Order } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './OrderDelivery.module.css'

const ADDRESS_PARTS = ['area', 'street', 'building', 'floor', 'apartment', 'landmark'] as const

/** Who the order goes to and where. What the customer left empty is not here. */
export function OrderDelivery({ order }: { order: Order }) {
  const { texts } = useLanguage()
  const rows = [
    { label: texts.name, value: order.contactName },
    { label: texts.phone, value: order.contactPhone },
    ...ADDRESS_PARTS.map((part) => ({ label: texts.addressParts[part], value: order.address[part] })),
    { label: texts.notes, value: order.notes },
    { label: texts.payment, value: texts.paymentMethods[order.paymentMethod] },
  ].filter(({ value }) => value !== null)

  return (
    <section className={styles.delivery}>
      <h2>{texts.deliveryDetails}</h2>
      <dl>
        {rows.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
