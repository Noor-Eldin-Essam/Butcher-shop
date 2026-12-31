import { useRevalidator } from 'react-router'
import { useLanguage } from '../hooks/useLanguage.ts'
import { Button } from './Button.tsx'
import { Message } from './Message.tsx'

/** What a route shows when it could not load, with a way to try again. */
export function LoadError() {
  const { texts } = useLanguage()
  const { state, revalidate } = useRevalidator()
  const isLoading = state === 'loading'

  return (
    <div role="alert">
      <Message title={texts.loadErrorTitle} text={texts.loadErrorText}>
        <Button disabled={isLoading} onClick={() => void revalidate()}>
          {isLoading ? texts.retrying : texts.retry}
        </Button>
      </Message>
    </div>
  )
}
