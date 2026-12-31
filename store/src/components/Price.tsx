import { useLanguage } from '../hooks/useLanguage.ts'
import { formatPrice } from '../i18n/format.ts'
import styles from './Price.module.css'

export function Price({ piastersPerKilo }: { piastersPerKilo: number }) {
  const { language, texts } = useLanguage()

  return (
    <p className={styles.price}>
      <strong>{formatPrice(piastersPerKilo, language)}</strong> {texts.perKilo}
    </p>
  )
}
