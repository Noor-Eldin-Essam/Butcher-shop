import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './CatalogIntro.module.css'

export function CatalogIntro() {
  const { texts } = useLanguage()

  return (
    <div className={styles.intro}>
      <h1>{texts.catalogTitle}</h1>
      <p>{texts.catalogIntro}</p>
    </div>
  )
}
