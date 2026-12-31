import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './Loading.module.css'

export function Loading() {
  const { texts } = useLanguage()

  return (
    <p className={styles.loading} role="status">
      {texts.loading}
    </p>
  )
}
