import type { ReactNode } from 'react'
import styles from './AccountPage.module.css'

type AccountPageProps = { title: string; intro?: string; children: ReactNode; footer: ReactNode }

/** A form on a card, with the way to the other form under it. */
export function AccountPage({ title, intro, children, footer }: AccountPageProps) {
  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <h1>{title}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {children}
      </section>
      <div className={styles.footer}>{footer}</div>
    </div>
  )
}
