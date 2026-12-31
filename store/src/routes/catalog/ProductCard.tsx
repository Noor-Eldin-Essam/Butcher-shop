import type { ReactNode } from 'react'
import { Price } from '../../components/Price.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './ProductCard.module.css'
import { ProductPicture } from './ProductPicture.tsx'

type ProductCardProps = {
  name: string
  stampText: string
  imageUrl: string | null
  description: string | null
  pricePerKg: number
  inStock: boolean
  /** Under the price, such as the way to order it */
  children?: ReactNode
}

export function ProductCard(props: ProductCardProps) {
  const { name, stampText, imageUrl, description, pricePerKg, inStock, children } = props
  const { texts } = useLanguage()

  return (
    <article className={styles.card}>
      <div className={inStock ? styles.picture : styles.fadedPicture}>
        <ProductPicture imageUrl={imageUrl} stampText={stampText} />
      </div>
      <div className={styles.details}>
        <h2>{name}</h2>
        {description && <p className={styles.description}>{description}</p>}
        <div className={styles.price}>
          <Price piastersPerKilo={pricePerKg} />
          {children}
        </div>
      </div>
      {!inStock && <strong className={styles.soldOut}>{texts.soldOut}</strong>}
    </article>
  )
}
