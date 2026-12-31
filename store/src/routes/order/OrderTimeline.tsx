import type { OrderStatus } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './OrderTimeline.module.css'

const STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered']

/** The way of the order to the door, and where it is now. A cancelled order is not on it. */
export function OrderTimeline({ status }: { status: OrderStatus }) {
  const { texts } = useLanguage()
  const current = STEPS.indexOf(status)

  if (current === -1) return null
  return (
    <ol className={styles.steps} aria-label={texts.orderSteps}>
      {STEPS.map((step, index) => {
        const isDone = index < current || status === 'delivered'
        return (
          <li key={step} data-done={isDone || undefined} aria-current={index === current ? 'step' : undefined}>
            <span className={styles.mark} aria-hidden="true">
              {isDone && '✓'}
            </span>
            {step === 'pending' && isDone ? texts.orderReceived : texts.orderStatuses[step]}
            {isDone && <span className={styles.done}>({texts.stepDone})</span>}
          </li>
        )
      })}
    </ol>
  )
}
