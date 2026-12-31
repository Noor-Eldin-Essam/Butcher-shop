import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './Loading.module.css'

export function Loading() {
  const { texts } = useLanguage()

  return (
    <p className={styles.loading} role="status">
      <span className={styles.needle} aria-hidden="true" />
      {texts.loading}
    </p>
  )
}
