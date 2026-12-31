import { Link } from 'react-router'
import type { LinkProps } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = Omit<LinkProps, 'className'> & { look?: 'main' | 'quiet' }

/** Goes somewhere, but looks like a button. */
export function ButtonLink({ look = 'main', ...props }: ButtonLinkProps) {
  return <Link className={look === 'main' ? styles.main : styles.quiet} {...props} />
}
