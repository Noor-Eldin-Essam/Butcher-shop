import type { ReactNode, SubmitEvent } from 'react'
import { Form, useNavigation, useSubmit } from 'react-router'
import type { ApiErrorCode } from '../api/client.ts'
import { Button } from './Button.tsx'
import styles from './DialogForm.module.css'
import { FormError } from './FormError.tsx'

type DialogFormProps = {
  error: ApiErrorCode | undefined
  submitLabel: string
  cancelLabel?: string
  onCancel: () => void
  children: ReactNode
}

/** Fields, then what went wrong, then save and cancel. Sends to the action of the route it is on. */
export function DialogForm(props: DialogFormProps) {
  const { error, submitLabel, cancelLabel = 'إلغاء', onCancel, children } = props
  const isSubmitting = useNavigation().formMethod !== undefined
  const submit = useSubmit()

  // Disables the button before the next click is handled, or a fast double click would record the same stock twice
  const submitOnce = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submit(event.currentTarget, { flushSync: true })
  }

  return (
    <Form method="post" onSubmit={submitOnce} className={styles.form}>
      {children}
      <FormError code={isSubmitting ? undefined : error} />
      <div className={styles.buttons}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'بنحفظ…' : submitLabel}
        </Button>
        <Button look="quiet" onClick={onCancel}>
          {cancelLabel}
        </Button>
      </div>
    </Form>
  )
}
