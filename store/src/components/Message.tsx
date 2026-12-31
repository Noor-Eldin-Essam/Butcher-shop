import type { ReactNode } from 'react'
import styles from './Message.module.css'

type MessageProps = { title: string; text: string; heading?: 'h1' | 'h2'; children?: ReactNode }

/** For when there is nothing else to show: a title, an explanation, and a way out. `h2` is for under a page's title. */
export function Message({ title, text, heading: Heading = 'h1', children }: MessageProps) {
  return (
    <div className={styles.message}>
      <Heading>{title}</Heading>
      <p>{text}</p>
      {children}
    </div>
  )
}
