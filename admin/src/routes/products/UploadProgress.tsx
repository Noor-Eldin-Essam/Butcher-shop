import { formatCount, formatPercent } from '../../i18n/numbers.ts'
import styles from './UploadProgress.module.css'
import type { Upload } from './useProductImages.ts'

/** When all of a picture is sent, the server is still making it smaller. */
export function UploadProgress({ upload: { number, count, fraction } }: { upload: Upload }) {
  const which = count > 1 ? `صورة ${formatCount(number)} من ${formatCount(count)}` : 'الصورة'

  return (
    <label className={styles.progress}>
      {fraction < 1 ? `بنرفع ${which}: ${formatPercent(fraction)}` : `بنجهّز ${which}…`}
      <progress value={fraction} />
    </label>
  )
}
