import type { ReactNode } from 'react'
import { Form, useNavigation } from 'react-router'
import type { ApiErrorCode } from '../api/client.ts'
import { Button } from './Button.tsx'
import styles from './DialogForm.module.css'
import { FormError } from './FormError.tsx'

type DialogFormProps = { error: ApiErrorCode | undefined; submitLabel: string; onCancel: () => void; children: ReactNode }

/** Fields, then what went wrong, then save and cancel. Sends to the action of the route it is on. */
export function DialogForm({ error, submitLabel, onCancel, children }: DialogFormProps) {
  const isSubmitting = useNavigation().formMethod !== undefined

  return (
    <Form method="post" className={styles.form}>
      {children}
      <FormError code={isSubmitting ? undefined : error} />
      <div className={styles.buttons}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'بنحفظ…' : submitLabel}
        </Button>
        <Button look="quiet" onClick={onCancel}>
          إلغاء
        </Button>
      </div>
    </Form>
  )
}
