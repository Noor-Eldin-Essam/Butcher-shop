import { MAX_GRAMS, WEIGHT_STEP_GRAMS } from '../cart/cart.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { formatWeight } from '../i18n/format.ts'
import styles from './WeightPicker.module.css'

const FINE_UNTIL_GRAMS = 5000

/** Every quarter up to 5 kilos and whole kilos after that. The buttons reach the quarters in between. */
function getChoices(grams: number): number[] {
  const choices = new Set([grams])
  for (let choice = WEIGHT_STEP_GRAMS; choice <= MAX_GRAMS; choice += choice < FINE_UNTIL_GRAMS ? WEIGHT_STEP_GRAMS : 1000) {
    choices.add(choice)
  }
  return [...choices].toSorted((a, b) => a - b)
}

type WeightPickerProps = { productName: string; grams: number; onChange: (grams: number) => void }

/** A quarter of a kilo at a time, or any weight from the list. */
export function WeightPicker({ productName, grams, onChange }: WeightPickerProps) {
  const { language, texts } = useLanguage()

  return (
    <div className={styles.picker} role="group" aria-label={`${texts.weight}: ${productName}`}>
      <button
        type="button"
        aria-label={texts.lessWeight}
        disabled={grams <= WEIGHT_STEP_GRAMS}
        onClick={() => onChange(grams - WEIGHT_STEP_GRAMS)}
      >
        −
      </button>
      <select aria-label={texts.weight} value={grams} onChange={(event) => onChange(Number(event.target.value))}>
        {getChoices(grams).map((choice) => (
          <option key={choice} value={choice}>
            {formatWeight(choice, language)}
          </option>
        ))}
      </select>
      <button
        type="button"
        aria-label={texts.moreWeight}
        disabled={grams >= MAX_GRAMS}
        onClick={() => onChange(grams + WEIGHT_STEP_GRAMS)}
      >
        +
      </button>
    </div>
  )
}
