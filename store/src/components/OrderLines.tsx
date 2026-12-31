import { useLanguage } from '../hooks/useLanguage.ts'
import { formatPrice, formatWeight } from '../i18n/format.ts'
import styles from './OrderLines.module.css'

export type OrderLine = { id: number; name: string; grams: number; total: number; note?: string }

/** What is in an order, to read and not to change. */
export function OrderLines({ lines }: { lines: OrderLine[] }) {
  const { language } = useLanguage()

  return (
    <ul className={styles.lines}>
      {lines.map(({ id, name, grams, total, note }) => (
        <li key={id}>
          <span>
            <strong>{name}</strong> <span className={styles.weight}>{formatWeight(grams, language)}</span>
            {note && <span className={styles.note}>{note}</span>}
          </span>
          <span className={styles.price}>{formatPrice(total, language)}</span>
        </li>
      ))}
    </ul>
  )
}
