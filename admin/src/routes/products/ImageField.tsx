import { FileImage } from './FileImage.tsx'
import styles from './ImageField.module.css'
import { IMAGE_TYPES } from './imageRules.ts'

type ImageFieldProps = {
  /** Chosen, but not saved yet */
  file: File | null
  currentUrl: string | null
  disabled: boolean
  onChoose: (file: File | null) => void
  onBroken: (file: File) => void
}

const ALT = 'الصورة زي ما هتظهر في المتجر'

/** Shows the picture as the store will crop it. All of it is the button that chooses another one. */
export function ImageField({ file, currentUrl, disabled, onChoose, onBroken }: ImageFieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.picture}>
        {file && <FileImage file={file} alt={ALT} onBroken={() => onBroken(file)} />}
        {!file && (currentUrl ? <img src={currentUrl} alt={ALT} /> : 'لسه مفيش صورة')}
      </span>
      <span className={styles.choose}>{file || currentUrl ? 'اختار صورة تانية' : 'اختار صورة'}</span>
      <input
        type="file"
        accept={IMAGE_TYPES.join()}
        disabled={disabled}
        onChange={(event) => onChoose(event.target.files?.[0] ?? null)}
      />
      <span className={styles.hint}>صورة بالعرض أحسن. JPG أو PNG أو WebP، لحد 8 ميجا.</span>
    </label>
  )
}
