import type { OrderDetails } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatPrice } from '../../i18n/format.ts'
import styles from './OrderRoute.module.css'
import { getTransferStage } from './progress.ts'
import { TransferDetails } from './TransferDetails.tsx'

/** What a customer who pays by transfer has to do now, if anything. */
export function OrderTransfer({ order, shopPhone }: { order: OrderDetails; shopPhone: string | null }) {
  const { language, texts } = useLanguage()
  const stage = getTransferStage(order)

  if (!stage) return null
  return (
    <section className={styles.card}>
      <h2>{texts.transferTitle}</h2>
      {stage === 'later' && <p>{texts.transferLater}</p>}
      {stage === 'now' && <TransferDetails total={order.total} transfer={order.transfer} shopPhone={shopPhone} />}
      {stage === 'paid' && <p>{texts.transferPaid}</p>}
      {stage === 'refund' && (
        <p>
          {texts.refund} <strong>{formatPrice(order.total, language)}</strong>
        </p>
      )}
    </section>
  )
}
