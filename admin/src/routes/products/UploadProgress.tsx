import { formatPercent } from '../../i18n/numbers.ts'
import styles from './UploadProgress.module.css'

/** `value` goes from 0 to 1. At 1 the browser has sent it all, and the server is making it smaller. */
export function UploadProgress({ value }: { value: number }) {
  return (
    <label className={styles.progress}>
      {value < 1 ? `بنرفع الصورة: ${formatPercent(value)}` : 'بنجهّز الصورة…'}
      <progress value={value} />
    </label>
  )
}
