import type { ComponentProps } from 'react'
import styles from './Button.module.css'

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & { quiet?: boolean }

/** A quiet one is for what matters less than the page's main button. */
export function Button({ type = 'button', quiet = false, ...props }: ButtonProps) {
  return <button type={type} className={quiet ? styles.quiet : styles.button} {...props} />
}
