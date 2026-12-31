import { useLoaderData } from 'react-router'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { OrderLines } from '../../components/OrderLines.tsx'
import { Totals } from '../../components/Totals.tsx'
import { getOrderItemName } from '../../i18n/names.ts'
import { NotFoundRoute } from '../not-found/NotFoundRoute.tsx'
import type { orderLoader } from './loader.ts'
import { OrderDelivery } from './OrderDelivery.tsx'
import { OrderHeading } from './OrderHeading.tsx'
import styles from './OrderRoute.module.css'

export function OrderRoute() {
  const order = useLoaderData<typeof orderLoader>()
  const { language, texts } = useLanguage()

  if (!order) return <NotFoundRoute />
  const lines = order.items.map((item) => ({
    id: item.id,
    name: getOrderItemName(item, language),
    grams: item.requestedGrams,
    total: item.lineTotal,
  }))

  return (
    <div className={styles.page}>
      <OrderHeading id={order.id} status={order.status} createdAt={order.createdAt} />
      <section className={styles.card}>
        <h2>{texts.yourOrder}</h2>
        <OrderLines lines={lines} />
        <Totals itemsTotal={order.total - order.deliveryFee} deliveryFee={order.deliveryFee} />
        <p className={styles.note}>{texts.estimateNote}</p>
      </section>
      <OrderDelivery order={order} />
    </div>
  )
}
