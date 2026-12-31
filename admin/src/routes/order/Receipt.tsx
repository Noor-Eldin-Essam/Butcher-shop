import { getReceiptUrl } from '../../api/orders.ts'
import { formatDateTime } from '../../i18n/numbers.ts'
import styles from './Receipt.module.css'

/** The customer's picture of the transfer. It opens in full in a new tab. */
export function Receipt({ id, receiptAt }: { id: number; receiptAt: string }) {
  const url = getReceiptUrl({ id, receiptAt })

  return (
    <a href={url} target="_blank" rel="noreferrer" className={styles.receipt}>
      <img src={url} alt="" />
      <span>
        <strong>إيصال التحويل</strong>
        <small>{formatDateTime(receiptAt)}. دوس عشان تكبّره.</small>
      </span>
    </a>
  )
}
