import { useState } from 'react'
import { Button } from '../../components/Button.tsx'
import styles from './NewPassword.module.css'

/** The one time the password is on the screen. It is not kept anywhere, so closing this loses it. */
export function NewPassword({ password, onDone }: { password: string; onDone: () => void }) {
  const [copyResult, setCopyResult] = useState('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopyResult('اتنسخت.')
    } catch {
      setCopyResult('ما اتنسختش. علّم عليها وانسخها بنفسك.')
    }
  }

  return (
    <>
      <p role="status">ابعتها للعميل دلوقتي. مش هتظهر تاني بعد ما تقفل.</p>
      <code className={styles.password} dir="ltr">
        {password}
      </code>
      <div className={styles.buttons}>
        <Button onClick={() => void copy()}>انسخها</Button>
        <Button look="quiet" onClick={onDone}>
          اقفل
        </Button>
        <span role="status">{copyResult}</span>
      </div>
    </>
  )
}
