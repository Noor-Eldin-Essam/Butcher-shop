import { Button } from '../../components/Button.tsx'
import styles from './OrderAlerts.module.css'

type OrderAlertsProps = { isConnected: boolean; isSoundOn: boolean; onTurnSoundOn: () => void }

/** What keeps the shop from hearing about new orders. Nothing, when all is well. */
export function OrderAlerts({ isConnected, isSoundOn, onTurnSoundOn }: OrderAlertsProps) {
  return (
    <>
      <div role="alert">
        {!isConnected && (
          <p className={styles.lost}>
            <strong>الاتصال مقطوع.</strong> الأوردرات الجديدة مش بتوصل هنا. بنجرّب لوحدنا كل شوية.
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
