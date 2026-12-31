import { useId, useState } from 'react'
import { Button } from '../../components/Button.tsx'
import { focus } from '../../components/focus.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './ChangeOrder.module.css'

/** Asks before cancelling, because it cannot be taken back. */
export function CancelQuestion({ isCancelling }: { isCancelling: boolean }) {
  const { texts } = useLanguage()
  const questionId = useId()
  const [answer, setAnswer] = useState<'asking' | 'kept' | null>(null)

  if (answer !== 'asking') {
    return (
      <Button quiet ref={answer === 'kept' ? focus : undefined} onClick={() => setAnswer('asking')}>
        {texts.cancelOrder}
      </Button>
    )
  }
  return (
    <div className={styles.question} role="group" aria-labelledby={questionId}>
      <p id={questionId}>{texts.cancelQuestion}</p>
      <div className={styles.answers}>
        <Button type="submit" disabled={isCancelling}>
          {isCancelling ? texts.cancelling : texts.cancelConfirm}
        </Button>
        <Button quiet ref={focus} onClick={() => setAnswer('kept')}>
          {texts.cancelKeep}
        </Button>
      </div>
    </div>
  )
}
