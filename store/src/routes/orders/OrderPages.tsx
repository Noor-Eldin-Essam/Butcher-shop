import { ButtonLink } from '../../components/ButtonLink.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import styles from './OrderPages.module.css'

export function OrderPages({ page, hasMore }: { page: number; hasMore: boolean }) {
  const { language, texts } = useLanguage()
  const ordersPath = localizePath('/orders', language)

  if (page === 1 && !hasMore) return null
  return (
    <nav className={styles.pages} aria-label={texts.orderPages}>
      {page > 1 && (
        <ButtonLink quiet to={`${ordersPath}?page=${page - 1}`}>
          {texts.newerOrders}
        </ButtonLink>
      )}
      {hasMore && (
        <ButtonLink quiet to={`${ordersPath}?page=${page + 1}`}>
          {texts.olderOrders}
        </ButtonLink>
      )}
    </nav>
  )
}
