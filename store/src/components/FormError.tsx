import type { ApiErrorCode } from '../api/client.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './FormError.module.css'

/** Always on the page, so screen readers announce what appears in it. Takes no space while empty. `products` are what it is about. */
export function FormError({ code, products = [] }: { code: ApiErrorCode | undefined; products?: string[] }) {
  const { texts } = useLanguage()

  return (
    <div role="alert" className={styles.alert}>
      {code && <p className={styles.error}>{[texts.errors[code], products.join(texts.listSeparator)].join(' ')}</p>}
    </div>
  )
}
