import { Button } from '../../components/Button.tsx'
import { formatCount } from '../../i18n/numbers.ts'
import styles from './ProductImages.module.css'

type ProductImagesProps = {
  urls: string[]
  disabled: boolean
  onMakeMain: (url: string) => void
  onRemove: (url: string) => void
}

/** The pictures as the store will crop them. The first one is the one on the card. */
export function ProductImages({ urls, disabled, onMakeMain, onRemove }: ProductImagesProps) {
  return (
    <ul className={styles.images}>
      {urls.map((url, index) => (
        <li key={url}>
          <img src={url} alt={`صورة ${formatCount(index + 1)}`} />
          {index === 0 ? (
            <strong>على الكارت</strong>
          ) : (
            <Button
              look="quiet"
              disabled={disabled}
              onClick={() => onMakeMain(url)}
              aria-label={`حطها على الكارت: صورة ${formatCount(index + 1)}`}
            >
              حطها على الكارت
            </Button>
          )}
          <Button
            look="quiet"
            disabled={disabled}
            onClick={() => onRemove(url)}
            aria-label={`امسح صورة ${formatCount(index + 1)}`}
          >
            امسح
          </Button>
        </li>
      ))}
    </ul>
  )
}
