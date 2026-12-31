import styles from './AddImages.module.css'
import { IMAGE_TYPES } from './imageRules.ts'

/** Choosing pictures uploads them. All of it is the button. */
export function AddImages({ disabled, onChoose }: { disabled: boolean; onChoose: (files: File[]) => void }) {
  const choose = (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])]
    // Choosing the same file again has to count as a choice
    input.value = ''
    if (files.length > 0) onChoose(files)
  }

  return (
    <label className={styles.add}>
      <strong>ضيف صور</strong>
      <span className={styles.hint}>
        تقدر تختار كذا صورة مرة واحدة. صورة بالعرض أحسن. JPG أو PNG أو WebP، لحد 8 ميجا للصورة.
      </span>
      <input
        type="file"
        multiple
        accept={IMAGE_TYPES.join()}
        disabled={disabled}
        onChange={(event) => choose(event.currentTarget)}
      />
    </label>
  )
}
