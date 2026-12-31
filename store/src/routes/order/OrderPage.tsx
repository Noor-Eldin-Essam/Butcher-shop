import type { OrderDetails } from '../../api/orders.ts'
import { useOrderUpdates } from '../../hooks/useOrderUpdates.ts'
import { ChangeOrder } from './ChangeOrder.tsx'
import { OrderDelivery } from './OrderDelivery.tsx'
import { OrderHeading } from './OrderHeading.tsx'
import { OrderItems } from './OrderItems.tsx'
import styles from './OrderRoute.module.css'
import { OrderTimeline } from './OrderTimeline.tsx'
import { OrderTransfer } from './OrderTransfer.tsx'

export function OrderPage({ order, shopPhone }: { order: OrderDetails; shopPhone: string | null }) {
  useOrderUpdates(order)

  return (
    <div className={styles.page}>
      <OrderHeading id={order.id} status={order.status} createdAt={order.createdAt} />
      <OrderTimeline status={order.status} />
      <OrderTransfer order={order} shopPhone={shopPhone} />
      <OrderItems order={order} />
      <OrderDelivery order={order} />
      <ChangeOrder status={order.status} shopPhone={shopPhone} />
    </div>
  )
}
