import { useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { Button } from '../../components/Button.tsx'
import { Message } from '../../components/Message.tsx'
import { errorMessages } from '../../i18n/errors.ts'
import styles from './FullPage.module.css'

export function DashboardError() {
  const error = useRouteError()
  const { state, revalidate } = useRevalidator()
  const isLoading = state === 'loading'

  return (
    <main className={styles.page}>
      <Message
        title="اللوحة ما فتحتش"
        text={errorMessages[error instanceof ApiError ? error.code : 'unexpected']}
      >
        <Button disabled={isLoading} onClick={() => void revalidate()}>
          {isLoading ? 'بنجرّب…' : 'حاول تاني'}
        </Button>
      </Message>
    </main>
  )
}
