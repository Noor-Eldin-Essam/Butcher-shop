import { Price } from '../../components/Price.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { MeatStamp } from './MeatStamp.tsx'
import styles from './ProductCard.module.css'

type ProductCardProps = {
  name: string
  stampText: string
  description: string | null
  pricePerKg: number
  inStock: boolean
}

export function ProductCard({ name, stampText, description, pricePerKg, inStock }: ProductCardProps) {
  const { texts } = useLanguage()

  return (
    <article className={styles.card}>
      <div className={inStock ? styles.picture : styles.fadedPicture}>
        <MeatStamp text={stampText} />
      </div>
      <div className={styles.details}>
        <h2>{name}</h2>
        {description && <p className={styles.description}>{description}</p>}
        <div className={styles.price}>
          <Price piastersPerKilo={pricePerKg} />
        </div>
      </div>
      {!inStock && <strong className={styles.soldOut}>{texts.soldOut}</strong>}
    </article>
  )
}
