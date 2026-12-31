import type { CSSProperties, ReactNode } from 'react'
import { Price } from '../../components/Price.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { useSeen } from '../../hooks/useSeen.ts'
import styles from './ProductCard.module.css'
import { ProductPhotos } from './ProductPhotos.tsx'

type ProductCardProps = {
  name: string
  stampText: string
  photoUrls: string[]
  description: string | null
  pricePerKg: number
  inStock: boolean
  /** Its turn among the cards that come in together */
  order: number
  /** Under the price, such as the way to order it */
  children?: ReactNode
}

export function ProductCard(props: ProductCardProps) {
  const { name, stampText, photoUrls, description, pricePerKg, inStock, order, children } = props
  const { texts } = useLanguage()
  const { ref, isSeen } = useSeen<HTMLElement>()

  return (
    <article
      ref={ref}
      className={styles.card}
      data-seen={isSeen || undefined}
      style={{ '--order': order } as CSSProperties}
    >
      <div className={inStock ? styles.picture : styles.fadedPicture}>
        <ProductPhotos name={name} stampText={stampText} urls={photoUrls} />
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
