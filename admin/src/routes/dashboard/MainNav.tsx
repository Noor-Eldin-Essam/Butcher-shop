import { NavLink } from 'react-router'
import { formatCount } from '../../i18n/numbers.ts'
import styles from './MainNav.module.css'
import { NavIcon } from './NavIcon.tsx'
import type { NavIconName } from './NavIcon.tsx'

const PAGES: { to: string; icon: NavIconName; name: string }[] = [
  { to: '/orders', icon: 'orders', name: 'الأوردرات' },
  { to: '/products', icon: 'products', name: 'الأصناف' },
  { to: '/catalog-lists', icon: 'lists', name: 'الأنواع والتقطيعات' },
  { to: '/customers', icon: 'customers', name: 'العملاء' },
  { to: '/settings', icon: 'settings', name: 'الإعدادات' },
]

/** On the side of a wide screen, and under the thumb on a phone. */
export function MainNav({ newOrderCount }: { newOrderCount: number }) {
  return (
    <nav className={styles.nav} aria-label="القايمة الرئيسية">
      {PAGES.map(({ to, icon, name }) => (
        <NavLink key={to} to={to} viewTransition>
          <NavIcon name={icon} />
          <span>{name}</span>
          {to === '/orders' && newOrderCount > 0 && (
            <strong key={newOrderCount} className={styles.count} aria-label={`${formatCount(newOrderCount)} جديد`}>
              {formatCount(newOrderCount)}
            </strong>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
