import { Form } from 'react-router'
import type { ApiErrorCode } from '../../api/client.ts'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import styles from './LoginForm.module.css'

export function LoginForm({ error, isSubmitting }: { error: ApiErrorCode | undefined; isSubmitting: boolean }) {
  return (
    <Form method="post" className={styles.form}>
      <h1>دخول لوحة الإدارة</h1>
      <Field label="الإيميل">
        <input type="email" name="email" dir="ltr" autoComplete="username" required />
      </Field>
      <Field label="كلمة السر">
        <input type="password" name="password" dir="ltr" autoComplete="current-password" required />
      </Field>
      <FormError code={error} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'بندخّلك…' : 'دخول'}
      </Button>
    </Form>
  )
}
