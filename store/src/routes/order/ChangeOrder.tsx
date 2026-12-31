import { useFetcher } from 'react-router'
import type { OrderStatus } from '../../api/orders.ts'
import { FormError } from '../../components/FormError.tsx'
import { PhoneLink } from '../../components/PhoneLink.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import type { cancelOrderAction } from './action.ts'
import { CancelQuestion } from './CancelQuestion.tsx'
import styles from './ChangeOrder.module.css'

/** How to get out of the order: by a button until the shop confirms it, and by calling the shop after that. */
export function ChangeOrder({ status, shopPhone }: { status: OrderStatus; shopPhone: string | null }) {
  const { texts } = useLanguage()
  // Kept here and not with the button, because a refusal usually means that the button is gone
  const { Form, data, state } = useFetcher<typeof cancelOrderAction>()
  const isCancelling = state !== 'idle'

  if (status === 'delivered' || status === 'cancelled') return null
  return (
    <div className={styles.change}>
      <FormError code={isCancelling ? undefined : data?.error} />
      {status === 'pending' ? (
        <Form method="post">
          <CancelQuestion isCancelling={isCancelling} />
        </Form>
      ) : (
        shopPhone && (
          <p>
            {texts.callToChange} <PhoneLink phone={shopPhone} />
          </p>
        )
      )}
    </div>
  )
}
