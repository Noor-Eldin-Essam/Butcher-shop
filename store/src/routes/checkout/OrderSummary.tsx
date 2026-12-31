import { Link } from 'react-router'
import { OrderLines } from '../../components/OrderLines.tsx'
import type { OrderLine } from '../../components/OrderLines.tsx'
import { Totals } from '../../components/Totals.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import styles from './OrderSummary.module.css'

type OrderSummaryProps = { lines: OrderLine[]; itemsTotal: number; deliveryFee: number }

/** What the customer is about to order, and that the price is not final yet. */
export function OrderSummary({ lines, itemsTotal, deliveryFee }: OrderSummaryProps) {
  const { language, texts } = useLanguage()

  return (
    <>
      <div className={styles.heading}>
        <h2>{texts.yourOrder}</h2>
        <Link to={localizePath('/cart', language)}>{texts.changeCart}</Link>
      </div>
      <OrderLines lines={lines} />
      <Totals itemsTotal={itemsTotal} deliveryFee={deliveryFee} />
      <p>{texts.estimateNote}</p>
    </>
  )
}
