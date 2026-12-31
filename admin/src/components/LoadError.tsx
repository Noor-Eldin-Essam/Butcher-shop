import { useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../api/client.ts'
import { errorMessages } from '../i18n/errors.ts'
import { Button } from './Button.tsx'
import { Message } from './Message.tsx'

/** What a route shows when it could not load, with a way to try again. */
export function LoadError({ title }: { title: string }) {
  const error = useRouteError()
  const { state, revalidate } = useRevalidator()
  const isLoading = state === 'loading'

  return (
    <Message title={title} text={errorMessages[error instanceof ApiError ? error.code : 'unexpected']}>
      <Button disabled={isLoading} onClick={() => void revalidate()}>
        {isLoading ? 'بنجرّب…' : 'حاول تاني'}
      </Button>
    </Message>
  )
}
