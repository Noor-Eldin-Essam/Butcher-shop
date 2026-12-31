import type { ReactNode } from 'react'
import styles from './Field.module.css'

/** A label around one input, select or textarea, with an optional line of help. */
export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className={styles.field}>
      {label}
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </label>
  )
}
