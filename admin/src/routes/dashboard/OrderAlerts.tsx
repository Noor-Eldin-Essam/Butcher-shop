import { Link } from 'react-router'
import { Button } from '../../components/Button.tsx'
import { formatCount } from '../../i18n/numbers.ts'
import { getOrdersPath } from '../orders/orderView.ts'
import styles from './OrderAlerts.module.css'

type OrderAlertsProps = {
  isConnected: boolean
  receiptCount: number
  isSoundOn: boolean
  onTurnSoundOn: () => void
}

/** What keeps the shop from hearing about new orders, and receipts to look at. Nothing, when all is well. */
export function OrderAlerts({ isConnected, receiptCount, isSoundOn, onTurnSoundOn }: OrderAlertsProps) {
  return (
    <>
      <div role="alert">
        {!isConnected && (
          <p className={styles.lost}>
            <strong>الاتصال مقطوع.</strong> الأوردرات الجديدة مش بتوصل هنا. بنجرّب لوحدنا كل شوية.
          </p>
        )}
      </div>
      <div role="status">
        {receiptCount > 0 && (
          <p className={styles.receipts}>
            إيصالات تحويل مستنية مراجعتك: {formatCount(receiptCount)}. <Link to={getOrdersPath('receipts')}>راجعها</Link>
          </p>
        )}
      </div>
      {!isSoundOn && (
        <div className={styles.sound}>
          <p>شغّل الصوت وسيب الصفحة مفتوحة، وهتسمع جرس مع كل أوردر جديد.</p>
          <Button look="quiet" onClick={onTurnSoundOn}>
            شغّل الصوت
          </Button>
        </div>
      )}
    </>
  )
}
