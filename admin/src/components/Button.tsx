import type { ComponentProps } from 'react'
import styles from './Button.module.css'

export function Button({ type = 'button', ...props }: Omit<ComponentProps<'button'>, 'className'>) {
  return <button type={type} className={styles.button} {...props} />
}
