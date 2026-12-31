import { useState } from 'react'
import { Button } from '../../components/Button.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'

/** Copies the text, and says whether it worked. */
export function CopyButton({ text }: { text: string }) {
  const { texts } = useLanguage()
  const [result, setResult] = useState<'copied' | 'copyFailed' | null>(null)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult('copied')
    } catch {
      setResult('copyFailed')
    }
  }

  return (
    <>
      <Button quiet onClick={() => void copy()}>
        {texts.copy}
      </Button>
      <span role="status">{result && texts[result]}</span>
    </>
  )
}
