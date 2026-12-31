import { useFetcher } from 'react-router'
import type { Order, OrderStatus } from '../../api/orders.ts'
import { Button } from '../../components/Button.tsx'
import { FormError } from '../../components/FormError.tsx'
import type { moveOrderAction } from './actions.ts'
import styles from './NextStep.module.css'
import { isWaitingForTransfer } from './payment.ts'

const nextSteps: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  pending: { to: 'confirmed', label: 'أكّد الأوردر' },
  confirmed: { to: 'preparing', label: 'ابدأ التجهيز' },
  preparing: { to: 'out_for_delivery', label: 'خرج للتوصيل' },
  out_for_delivery: { to: 'delivered', label: 'اتسلّم للعميل' },
}

/** The one thing to do now, whatever state the order is in. */
export function NextStep({ order }: { order: Order }) {
  const { Form, data, state } = useFetcher<typeof moveOrderAction>()
  const isMoving = state !== 'idle'
  const next = nextSteps[order.status]
  const isLeavingUnpaid = order.status === 'preparing' && isWaitingForTransfer(order)

  return (
    <div className={styles.step}>
      {isLeavingUnpaid && <p className={styles.warning}>التحويل لسه ما وصلش. اتأكد قبل ما الأوردر يخرج.</p>}
      <FormError code={isMoving ? undefined : data?.error} />
      {next && (
        <Form method="post" action="status">
          <input type="hidden" name="from" value={order.status} />
          <input type="hidden" name="to" value={next.to} />
          <Button type="submit" disabled={isMoving}>
            {isMoving ? 'لحظة…' : next.label}
          </Button>
        </Form>
      )}
    </div>
  )
}
