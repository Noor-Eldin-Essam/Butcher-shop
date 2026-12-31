import type { Order } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './OrderDelivery.module.css'

export function OrderDelivery({ order }: { order: Order }) {
  const { texts } = useLanguage()
  const rows = [
    { label: texts.name, value: order.contactName },
    { label: texts.phone, value: order.contactPhone },
    { label: texts.address, value: order.address },
    ...(order.notes ? [{ label: texts.notes, value: order.notes }] : []),
    { label: texts.payment, value: texts.paymentMethods[order.paymentMethod] },
  ]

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
      {order.paymentMethod === 'transfer' && <p>{texts.transferHint}</p>}
    </section>
  )
}
