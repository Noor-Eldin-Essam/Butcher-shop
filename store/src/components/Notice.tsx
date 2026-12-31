import type { ReactNode } from 'react'
import styles from './Notice.module.css'

/** Something to know before going on, on a page that still works. */
export function Notice({ children }: { children: ReactNode }) {
  return <div className={styles.notice}>{children}</div>
}
