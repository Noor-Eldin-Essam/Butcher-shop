import { useRevalidator } from 'react-router'
import { Button } from '../../components/Button.tsx'
import { Message } from '../../components/Message.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'

export function CatalogError() {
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
