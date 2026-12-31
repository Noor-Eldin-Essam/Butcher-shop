import type { ApiErrorCode } from '../api/client.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './FormError.module.css'

/** Always on the page, so screen readers announce what appears in it. Takes no space while empty. */
export function FormError({ code }: { code: ApiErrorCode | undefined }) {
  const { texts } = useLanguage()

  return (
    <div role="alert" className={styles.alert}>
      {code && <p className={styles.error}>{texts.errors[code]}</p>}
    </div>
  )
}
