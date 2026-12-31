import type { OrderDetails } from '../../api/orders.ts'
import { Notice } from '../../components/Notice.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { useOrderUpdates } from '../../hooks/useOrderUpdates.ts'
import { ChangeOrder } from './ChangeOrder.tsx'
import { OrderDelivery } from './OrderDelivery.tsx'
import { OrderHeading } from './OrderHeading.tsx'
import { OrderItems } from './OrderItems.tsx'
import styles from './OrderRoute.module.css'
import { OrderTimeline } from './OrderTimeline.tsx'
import { OrderTransfer } from './OrderTransfer.tsx'

type OrderPageProps = { order: OrderDetails; shopPhone: string | null; isFromEarlierAttempt: boolean }

export function OrderPage({ order, shopPhone, isFromEarlierAttempt }: OrderPageProps) {
  const { texts } = useLanguage()
  useOrderUpdates(order)

  return (
    <div className={styles.page}>
      {isFromEarlierAttempt && (
        <Notice>
          <p>{texts.earlierAttempt}</p>
        </Notice>
      )}
      <OrderHeading id={order.id} status={order.status} createdAt={order.createdAt} />
      <OrderTimeline status={order.status} />
      <OrderTransfer order={order} shopPhone={shopPhone} />
      <OrderItems order={order} />
      <OrderDelivery order={order} />
      <ChangeOrder status={order.status} shopPhone={shopPhone} />
    </div>
  )
}
