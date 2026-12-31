import { useLoaderData } from 'react-router'
import type { OrderGroup } from '../../api/orders.ts'
import { Message } from '../../components/Message.tsx'
import { PageHeader } from '../../components/PageHeader.tsx'
import type { ordersLoader } from './loader.ts'
import { OrderPages } from './OrderPages.tsx'
import { OrderRow } from './OrderRow.tsx'
import styles from './OrdersRoute.module.css'
import { OrderTabs } from './OrderTabs.tsx'

const emptyTexts: Record<OrderGroup, { title: string; text: string }> = {
  new: { title: 'مفيش أوردرات جديدة', text: 'أول ما عميل يطلب، الأوردر هيظهر هنا لوحده.' },
  active: { title: 'مفيش أوردرات شغالة', text: 'الأوردر بيتنقل هنا بعد ما تأكده، ولحد ما يتسلّم.' },
  receipts: { title: 'مفيش إيصالات للمراجعة', text: 'لما عميل يبعت إيصال تحويل، الأوردر بيظهر هنا لحد ما تراجعه.' },
  delivered: { title: 'لسه مفيش أوردرات اتسلّمت', text: 'كل أوردر يتسلّم هيتحفظ هنا.' },
  cancelled: { title: 'مفيش أوردرات اتلغت', text: 'لو أوردر اتلغى، هتلاقيه هنا.' },
}

export function OrdersRoute() {
  const { group, page, orders, hasMore } = useLoaderData<typeof ordersLoader>()

  return (
    <>
      <PageHeader title="الأوردرات" />
      <OrderTabs current={group} />
      {orders.length === 0 && page === 1 ? (
        <Message {...emptyTexts[group]} />
      ) : (
        <>
          <ul className={styles.list}>
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
          <OrderPages group={group} page={page} hasMore={hasMore} />
        </>
      )}
    </>
  )
}
