import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './CatalogLoading.module.css'

export function CatalogLoading() {
  const { texts } = useLanguage()

  return (
    <p className={styles.loading} role="status">
      {texts.loading}
    </p>
  )
}
