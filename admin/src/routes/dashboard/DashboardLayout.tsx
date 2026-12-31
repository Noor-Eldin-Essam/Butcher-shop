import { Form, NavLink, Outlet, useLoaderData } from 'react-router'
import styles from './DashboardLayout.module.css'
import type { dashboardLoader } from './loader.ts'

export function DashboardLayout() {
  const user = useLoaderData<typeof dashboardLoader>()

  return (
    <div className={styles.layout}>
      <header className={styles.bar}>
        <span className={styles.brand}>كيلو وربع</span>
        <nav className={styles.nav} aria-label="القايمة الرئيسية">
          <NavLink to="/products">الأصناف</NavLink>
          <NavLink to="/catalog-lists">الأنواع والتقطيعات</NavLink>
          <NavLink to="/customers">العملاء</NavLink>
          <NavLink to="/settings">الإعدادات</NavLink>
        </nav>
        <Form method="post" action="/logout" className={styles.account}>
          <span className={styles.email} dir="ltr">
            {user.email}
          </span>
          <button type="submit">خروج</button>
        </Form>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
