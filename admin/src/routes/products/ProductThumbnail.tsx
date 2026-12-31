import { Link } from 'react-router'
import styles from './ProductThumbnail.module.css'

/** The product's picture, or an empty place for one. Either way it opens the picture's dialog. */
export function ProductThumbnail({ imageUrl, name, to }: { imageUrl: string | null; name: string; to: string }) {
  return (
    <Link to={to} className={styles.thumbnail} aria-label={imageUrl ? `صورة ${name}` : `ضيف صورة ${name}`}>
      {imageUrl ? <img src={imageUrl} alt="" loading="lazy" /> : 'ضيف صورة'}
    </Link>
  )
}
