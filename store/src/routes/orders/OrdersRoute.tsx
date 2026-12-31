import { useLoaderData } from 'react-router'
import { ButtonLink } from '../../components/ButtonLink.tsx'
import { Message } from '../../components/Message.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { getHomePath } from '../../i18n/language.ts'
import type { ordersLoader } from './loader.ts'
import { OrderCard } from './OrderCard.tsx'
import { OrderPages } from './OrderPages.tsx'
import styles from './OrdersRoute.module.css'

export function OrdersRoute() {
  const { orders, page, hasMore } = useLoaderData<typeof ordersLoader>()
  const { language, texts } = useLanguage()

  if (orders.length === 0 && page === 1) {
    return (
      <Message title={texts.noOrdersTitle} text={texts.noOrdersText}>
        <ButtonLink to={getHomePath(language)}>{texts.seeProducts}</ButtonLink>
      </Message>
    )
  }
  return (
    <div className={styles.page}>
      <h1>{texts.myOrders}</h1>
      <ul className={styles.list}>
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>
      <OrderPages page={page} hasMore={hasMore} />
    </div>
  )
}
