import type { ComponentProps } from 'react'
import styles from './Button.module.css'

type Look = 'main' | 'quiet'
const looks: Record<Look, string | undefined> = { main: styles.main, quiet: styles.quiet }

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & { look?: Look }

/** `main` is the one thing the screen is for. Everything else is `quiet`. */
export function Button({ type = 'button', look = 'main', ...props }: ButtonProps) {
  return <button type={type} className={looks[look]} {...props} />
}
