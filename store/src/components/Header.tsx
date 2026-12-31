import { Link, useLocation } from 'react-router'
import { useLanguage } from '../hooks/useLanguage.ts'
import { getHomePath, getOtherLanguagePath } from '../i18n/language.ts'
import styles from './Header.module.css'

const otherLanguage = {
  ar: { code: 'en', name: 'English' },
  en: { code: 'ar', name: 'العربية' },
} as const

/** The shop's tiled wall, with its name on it. The name is a logo, so it is the same in both languages. */
export function Header() {
  const { pathname, search } = useLocation()
  const { language, texts } = useLanguage()
  const other = otherLanguage[language]

  return (
    <header className={styles.wall}>
      <div className={styles.content}>
        <Link className={styles.brand} to={getHomePath(language)} aria-label={texts.homeLink}>
          <span lang="ar">كيلو وربع</span>
        </Link>
        <Link
          className={styles.language}
          to={getOtherLanguagePath(pathname) + search}
          lang={other.code}
          hrefLang={other.code}
        >
          {other.name}
        </Link>
      </div>
    </header>
  )
}
