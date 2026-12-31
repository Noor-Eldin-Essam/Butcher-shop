import type { ReactNode, Ref } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = { to: string; quiet?: boolean; ref?: Ref<HTMLAnchorElement>; children: ReactNode }

/** Goes to another page, and looks like a button. A quiet one is for what matters less than the page's main button. */
export function ButtonLink({ to, quiet = false, ref, children }: ButtonLinkProps) {
  return (
    <Link viewTransition ref={ref} to={to} className={quiet ? styles.quiet : styles.button}>
      {children}
    </Link>
  )
}
