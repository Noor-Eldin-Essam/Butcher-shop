import { Link } from 'react-router'
import { getReceiptUrl } from '../../api/orders.ts'
import { formatDateTime } from '../../i18n/numbers.ts'
import styles from './Receipt.module.css'

/** The customer's picture of the transfer, small. It opens large, over the order. */
export function Receipt({ id, receiptAt }: { id: number; receiptAt: string }) {
  return (
    <Link to="receipt" className={styles.receipt}>
      <img src={getReceiptUrl({ id, receiptAt })} alt="" />
      <span>
        <strong>إيصال التحويل</strong>
        <small>{formatDateTime(receiptAt)}. دوس عشان تكبّره.</small>
      </span>
    </Link>
  )
}
