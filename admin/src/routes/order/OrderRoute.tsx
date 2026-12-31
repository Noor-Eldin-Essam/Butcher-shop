import { Outlet, useLoaderData } from 'react-router'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { OrderStatusBadge } from '../../components/OrderStatusBadge.tsx'
import { PageHeader } from '../../components/PageHeader.tsx'
import { formatCount, formatDateTime } from '../../i18n/numbers.ts'
import type { orderLoader } from './loader.ts'
import { NextStep } from './NextStep.tsx'
import { OrderCustomer } from './OrderCustomer.tsx'
import { OrderItems } from './OrderItems.tsx'
import { OrderPayment } from './OrderPayment.tsx'
import styles from './OrderRoute.module.css'
import { WeightsForm } from './WeightsForm.tsx'

export function OrderRoute() {
  const order = useLoaderData<typeof orderLoader>()
  const { status, items } = order
  const canWeigh = status === 'preparing' && !order.paidAt
  const isWeighed = items.every(({ actualGrams }) => actualGrams !== null)
  const canCancel = status === 'pending' || status === 'confirmed' || status === 'preparing'

  return (
    <>
      <PageHeader title={`أوردر ${formatCount(order.id)}`}>
        <OrderStatusBadge status={status} />
      </PageHeader>
      <p className={styles.date}>
        <time dateTime={order.createdAt}>{formatDateTime(order.createdAt)}</time>
      </p>
      <div className={styles.cards}>
        <section className={styles.card}>
          <h2>الأصناف</h2>
          {canWeigh ? (
            <WeightsForm key={order.id} items={items} isWeighed={isWeighed} hasReceipt={order.receiptAt !== null} />
          ) : <OrderItems items={items} />}
          <OrderPayment order={order} isFinal={isWeighed} />
        </section>
        <OrderCustomer order={order} />
      </div>
      <div className={styles.steps}>
        {(status !== 'preparing' || isWeighed) && <NextStep order={order} />}
        {canCancel && (
          <ButtonLink look="quiet" to="cancel">
            الغي الأوردر
          </ButtonLink>
        )}
      </div>
      <Outlet />
    </>
  )
}
