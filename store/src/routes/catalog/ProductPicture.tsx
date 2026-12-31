import { useState } from 'react'
import { MeatStamp } from './MeatStamp.tsx'
import styles from './ProductPicture.module.css'

/** The photo, or the stamp when there is none. The card's title already says what the photo shows. */
export function ProductPicture({ imageUrl, stampText }: { imageUrl: string | null; stampText: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!imageUrl || imageUrl === failedUrl) return <MeatStamp text={stampText} />
  return <img className={styles.photo} src={imageUrl} alt="" loading="lazy" onError={() => setFailedUrl(imageUrl)} />
}
