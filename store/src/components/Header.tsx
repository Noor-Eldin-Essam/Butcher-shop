import { Link, useLocation } from 'react-router'
import type { User } from '../api/auth.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { getHomePath, getOtherLanguagePath } from '../i18n/language.ts'
import { AccountMenu } from './AccountMenu.tsx'
import { CartLink } from './CartLink.tsx'
import styles from './Header.module.css'

const otherLanguage = {
  ar: { code: 'en', name: 'English', shortName: 'EN' },
  en: { code: 'ar', name: 'العربية', shortName: 'ع' },
} as const

/** The shop's tiled wall, with its name on it. The name is a logo, so it is the same in both languages. */
export function Header({ user }: { user: User | null | undefined }) {
  const { pathname, search } = useLocation()
  const { language, texts } = useLanguage()
  const other = otherLanguage[language]

  return (
    <header className={styles.wall}>
      <div className={styles.content}>
        <Link viewTransition className={styles.brand} to={getHomePath(language)} aria-label={texts.homeLink}>
          <span lang="ar">كيلو وربع</span>
        </Link>
        <div className={styles.actions}>
          {user !== undefined && <AccountMenu user={user} />}
          <CartLink />
          <Link
            className={styles.button}
            to={getOtherLanguagePath(pathname) + search}
            lang={other.code}
            hrefLang={other.code}
          >
            <span className={styles.fullName}>{other.name}</span>
            <span className={styles.shortName} aria-hidden="true">
              {other.shortName}
            </span>
          </Link>
        </div>
      </div>
    </header>
  )
}
