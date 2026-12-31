import type { Order } from '../../api/orders.ts'
import { OrderLines } from '../../components/OrderLines.tsx'
import { Totals } from '../../components/Totals.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatWeight } from '../../i18n/format.ts'
import { getOrderItemName } from '../../i18n/names.ts'
import styles from './OrderRoute.module.css'
import { isWeighed } from './progress.ts'

/** What was ordered and what it costs. After weighing, the actual weight comes first, because it is what is paid for. */
export function OrderItems({ order }: { order: Order }) {
  const { language, texts } = useLanguage()
  const isFinal = isWeighed(order)
  const lines = order.items.map((item) => ({
    id: item.id,
    name: getOrderItemName(item, language),
    grams: item.actualGrams ?? item.requestedGrams,
    total: item.lineTotal,
    ...(item.actualGrams !== null && {
      note: `${texts.requestedWeight} ${formatWeight(item.requestedGrams, language)}`,
    }),
  }))

  return (
    <section className={styles.card}>
      <h2>{texts.yourOrder}</h2>
      <OrderLines lines={lines} />
      <Totals itemsTotal={order.total - order.deliveryFee} deliveryFee={order.deliveryFee} isFinal={isFinal} />
      {!isFinal && order.status !== 'cancelled' && <p className={styles.note}>{texts.estimateNote}</p>}
    </section>
  )
}
