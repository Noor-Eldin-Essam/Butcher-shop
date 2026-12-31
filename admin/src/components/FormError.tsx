import type { ApiErrorCode } from '../api/client.ts'
import { errorMessages } from '../i18n/errors.ts'
import styles from './FormError.module.css'

/**
 * Always on the page, so screen readers announce what appears in it. Takes no space while empty.
 * `about`: which of several things it is for.
 */
export function FormError({ code, about }: { code: ApiErrorCode | undefined; about?: string | undefined }) {
  return (
    <div role="alert" className={styles.alert}>
      {code && (
        <p className={styles.error}>
          {about && (
            <>
              <bdi>{about}</bdi>:{' '}
            </>
          )}
          {errorMessages[code]}
        </p>
      )}
    </div>
  )
}
