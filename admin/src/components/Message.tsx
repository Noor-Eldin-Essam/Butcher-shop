import type { ReactNode } from 'react'
import styles from './Message.module.css'

/** A page that has only something to say: a title, an explanation, and a way out. */
export function Message({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <div className={styles.message}>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </div>
  )
}
