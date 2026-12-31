import { Form, Link } from 'react-router'
import type { User } from '../api/auth.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { useLoginPath } from '../hooks/useLoginPath.ts'
import { localizePath } from '../i18n/language.ts'
import styles from './Header.module.css'

/** Log in, or who is logged in and the way out. */
export function AccountMenu({ user }: { user: User | null }) {
  const { language, texts } = useLanguage()
  const loginPath = useLoginPath()

  if (!user) {
    return (
      <div className={styles.account}>
        <Link viewTransition className={styles.accountButton} to={loginPath}>
          {texts.logIn}
        </Link>
      </div>
    )
  }
  return (
    <Form method="post" action={localizePath('/logout', language)} className={styles.account}>
      <span className={styles.greeting}>
        {texts.loggedInAs} <bdi>{user.name}</bdi>
      </span>
      <Link viewTransition className={styles.accountButton} to={localizePath('/orders', language)}>
        {texts.myOrders}
      </Link>
      <button type="submit" className={styles.accountButton}>
        {texts.logOut}
      </button>
    </Form>
  )
}
