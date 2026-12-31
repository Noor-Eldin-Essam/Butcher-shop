import { useLanguage } from '../hooks/useLanguage.ts'
import { formatPrice } from '../i18n/format.ts'
import styles from './Totals.module.css'

/** What the meat costs, the delivery, and both together. The delivery is null while the shop has not set it. */
export function Totals({ itemsTotal, deliveryFee }: { itemsTotal: number; deliveryFee: number | null }) {
  const { language, texts } = useLanguage()
  const rows = [
    { label: texts.itemsTotal, amount: itemsTotal },
    ...(deliveryFee === null ? [] : [{ label: texts.delivery, amount: deliveryFee }]),
  ]

  return (
    <dl className={styles.totals}>
      {rows.map(({ label, amount }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{formatPrice(amount, language)}</dd>
        </div>
      ))}
      <div className={styles.total}>
        <dt>{texts.estimatedTotal}</dt>
        <dd>{formatPrice(itemsTotal + (deliveryFee ?? 0), language)}</dd>
      </div>
    </dl>
  )
}
