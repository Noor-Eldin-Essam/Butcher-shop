import type { ReactNode } from 'react'
import { ScaleDial } from '../../components/ScaleDial.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './CatalogIntro.module.css'

const SHOP_NAME_GRAMS = 1250

/** The shop's window: the title, its scale on a kilo and a quarter, and what the visitor should know before choosing. */
export function CatalogIntro({ children }: { children?: ReactNode }) {
  const { texts } = useLanguage()

  return (
    <div className={styles.window}>
      <div className={styles.content}>
        <h1>{texts.catalogTitle}</h1>
        <div className={styles.text}>
          <p>{texts.catalogIntro}</p>
          {children}
        </div>
        <div className={styles.scale}>
          <ScaleDial grams={SHOP_NAME_GRAMS} />
        </div>
      </div>
    </div>
  )
}
