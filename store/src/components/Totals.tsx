import { useLanguage } from '../hooks/useLanguage.ts'
import { formatPrice } from '../i18n/format.ts'
import styles from './Totals.module.css'

type TotalsProps = {
  itemsTotal: number
  /** Null while the shop has not set it */
  deliveryFee: number | null
  /** Weighed, so the total will not change */
  isFinal?: boolean
}

/** What the meat costs, the delivery, and both together. */
export function Totals({ itemsTotal, deliveryFee, isFinal = false }: TotalsProps) {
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
        <dt>{isFinal ? texts.finalTotal : texts.estimatedTotal}</dt>
        <dd>{formatPrice(itemsTotal + (deliveryFee ?? 0), language)}</dd>
      </div>
    </dl>
  )
}
