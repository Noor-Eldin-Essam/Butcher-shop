import { useLanguage } from '../hooks/useLanguage.ts'
import styles from './TurnButton.module.css'

type TurnButtonProps = { to: 'previous' | 'next'; disabled: boolean; onClick: () => void }

/** The arrow points to where the photo comes from, which is not the same side in both languages. */
export function TurnButton({ to, disabled, onClick }: TurnButtonProps) {
  const { texts } = useLanguage()

  return (
    <button
      type="button"
      className={to === 'next' ? styles.next : styles.previous}
      aria-label={to === 'next' ? texts.nextPhoto : texts.previousPhoto}
      // Not `disabled`: at the last photo the keyboard would lose its place
      aria-disabled={disabled}
      onClick={() => !disabled && onClick()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m15 4-8 8 8 8" />
      </svg>
    </button>
  )
}
