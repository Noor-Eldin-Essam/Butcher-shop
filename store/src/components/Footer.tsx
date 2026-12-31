import { Link } from 'react-router'
import { useLanguage } from '../hooks/useLanguage.ts'
import { INFO_PAGES, infoTexts } from '../i18n/info.ts'
import { localizePath } from '../i18n/language.ts'
import styles from './Footer.module.css'

export function Footer() {
  const { language, texts } = useLanguage()

  return (
    <footer className={styles.footer}>
      <nav className={styles.links} aria-label={texts.aboutShop}>
        {INFO_PAGES.map((page) => (
          <Link key={page} to={localizePath(`/${page}`, language)}>
            {infoTexts[language][page].title}
          </Link>
        ))}
      </nav>
    </footer>
  )
}
