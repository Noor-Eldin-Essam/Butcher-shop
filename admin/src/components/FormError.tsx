import type { ApiErrorCode } from '../api/client.ts'
import { errorMessages } from '../i18n/errors.ts'
import styles from './FormError.module.css'

/** Always on the page, so screen readers announce what appears in it. Takes no space while empty. */
export function FormError({ code }: { code: ApiErrorCode | undefined }) {
  return (
    <div role="alert" className={styles.alert}>
      {code && <p className={styles.error}>{errorMessages[code]}</p>}
    </div>
  )
}
