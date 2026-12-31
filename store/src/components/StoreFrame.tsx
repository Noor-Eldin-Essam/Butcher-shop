import { useLayoutEffect } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../api/auth.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { Awning } from './Awning.tsx'
import { Footer } from './Footer.tsx'
import { Header } from './Header.tsx'
import styles from './StoreFrame.module.css'

/** Around every page: the header, the footer, and the language of the document itself. The user is undefined until it is known. */
export function StoreFrame({ user, children }: { user?: User | null; children: ReactNode }) {
  const { language, texts } = useLanguage()

  // <html> and the title are outside React. Before the first paint, or /en would start from the right for a moment
  useLayoutEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr'
    document.title = texts.documentTitle
  }, [language, texts])

  return (
    <>
      <Header user={user} />
      <Awning />
      <main className={styles.page}>{children}</main>
      <Footer />
    </>
  )
}
