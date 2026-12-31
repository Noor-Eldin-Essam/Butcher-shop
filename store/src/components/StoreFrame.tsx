import { useLayoutEffect } from 'react'
import { Outlet } from 'react-router'
import { useLanguage } from '../hooks/useLanguage.ts'
import { Header } from './Header.tsx'
import styles from './StoreLayout.module.css'

/** Around every page: the header, and the language of the document itself. */
export function StoreLayout() {
  const { language, texts } = useLanguage()

  // <html> and the title are outside React. Before the first paint, or /en would start from the right for a moment
  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.title = texts.documentTitle
  }, [language, texts])

  return (
    <>
      <Header />
      <main className={styles.page}>
        <Outlet />
      </main>
    </>
  )
}
