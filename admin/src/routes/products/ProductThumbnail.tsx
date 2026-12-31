import { Link } from 'react-router'
import { formatCount } from '../../i18n/numbers.ts'
import styles from './ProductThumbnail.module.css'

/** The product's main picture and how many it has, or an empty place for one. Either way it opens their dialog. */
export function ProductThumbnail({ imageUrls, name, to }: { imageUrls: string[]; name: string; to: string }) {
  const [mainUrl] = imageUrls

  return (
    <Link to={to} className={styles.thumbnail} aria-label={mainUrl ? `صور ${name}` : `ضيف صور ${name}`}>
      {mainUrl ? <img src={mainUrl} alt="" loading="lazy" /> : 'ضيف صور'}
      {imageUrls.length > 1 && <span className={styles.count}>{formatCount(imageUrls.length)}</span>}
    </Link>
  )
}
