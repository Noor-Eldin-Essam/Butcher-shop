import { Form, Outlet, useLoaderData } from 'react-router'
import { useNewOrders } from '../../hooks/useNewOrders.ts'
import { useOrderSound } from '../../hooks/useOrderSound.ts'
import { useTitleCount } from '../../hooks/useTitleCount.ts'
import styles from './DashboardLayout.module.css'
import type { dashboardLoader } from './loader.ts'
import { MainNav } from './MainNav.tsx'
import { OrderAlerts } from './OrderAlerts.tsx'

export function DashboardLayout() {
  const { user, summary } = useLoaderData<typeof dashboardLoader>()
  const { pending, receipts } = summary
  const sound = useOrderSound()
  const { isConnected } = useNewOrders(summary, sound.play)
  useTitleCount(pending.count)

  return (
    <div className={styles.layout}>
      <header className={styles.bar}>
        <span className={styles.brand}>كيلو وربع</span>
        <MainNav newOrderCount={pending.count} />
        <Form method="post" action="/logout" className={styles.account}>
          <span className={styles.email} dir="ltr">
            {user.email}
          </span>
          <button type="submit">خروج</button>
        </Form>
      </header>
      <main className={styles.content}>
        <OrderAlerts
          isConnected={isConnected}
          receiptCount={receipts.count}
          isSoundOn={sound.isOn}
          onTurnSoundOn={sound.turnOn}
        />
        <Outlet />
      </main>
    </div>
  )
}
