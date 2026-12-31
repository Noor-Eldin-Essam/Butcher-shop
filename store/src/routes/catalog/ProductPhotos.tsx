import { useState } from 'react'
import { PhotoViewer } from '../../components/PhotoViewer.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { formatCount } from '../../i18n/format.ts'
import { MeatStamp } from './MeatStamp.tsx'
import styles from './ProductPhotos.module.css'

type ProductPhotosProps = { name: string; stampText: string; urls: string[] }

/** The product's first photo, which opens all of them, or the stamp when there is none. */
export function ProductPhotos({ name, stampText, urls }: ProductPhotosProps) {
  const { language, texts } = useLanguage()
  const [failedUrl, setFailedUrl] = useState<string>()
  const [isOpen, setIsOpen] = useState(false)
  const [mainUrl] = urls

  if (mainUrl === undefined || mainUrl === failedUrl) return <MeatStamp text={stampText} />
  return (
    <>
      <button
        type="button"
        className={styles.open}
        aria-label={`${texts.openPhotos} ${name}`}
        onClick={() => setIsOpen(true)}
      >
        <img src={mainUrl} alt="" loading="lazy" onError={() => setFailedUrl(mainUrl)} />
        {urls.length > 1 && (
          <span className={styles.count}>
            {texts.photos}: {formatCount(urls.length, language)}
          </span>
        )}
      </button>
      {isOpen && <PhotoViewer title={name} urls={urls} onClose={() => setIsOpen(false)} />}
    </>
  )
}
