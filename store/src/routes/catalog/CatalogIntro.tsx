import type { ReactNode } from 'react'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './CatalogIntro.module.css'

/** The title, and under it what the visitor should know before choosing. */
export function CatalogIntro({ children }: { children?: ReactNode }) {
  const { texts } = useLanguage()

  return (
    <div className={styles.intro}>
      <h1>{texts.catalogTitle}</h1>
      <p>{texts.catalogIntro}</p>
      {children}
    </div>
  )
}
