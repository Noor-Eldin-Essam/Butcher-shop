import { Form } from 'react-router'
import type { ApiErrorCode } from '../../api/client.ts'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'

export function ForgotPasswordForm({ error, isSubmitting }: { error: ApiErrorCode | undefined; isSubmitting: boolean }) {
  const { texts } = useLanguage()

  return (
    <Form method="post">
      <Field label={texts.email} hint={texts.forgotHint}>
        <input type="email" name="email" dir="ltr" autoComplete="username" required />
      </Field>
      <FormError code={error} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? texts.sendingLink : texts.sendLink}
      </Button>
    </Form>
  )
}
