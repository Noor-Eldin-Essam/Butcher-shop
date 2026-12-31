import { Form } from 'react-router'
import type { ApiErrorCode } from '../../api/client.ts'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'

export function RegisterForm({ error, isSubmitting }: { error: ApiErrorCode | undefined; isSubmitting: boolean }) {
  const { texts } = useLanguage()

  return (
    <Form method="post">
      <Field label={texts.name}>
        <input name="name" autoComplete="name" maxLength={80} required />
      </Field>
      <Field label={texts.phone} hint={texts.phoneHint}>
        <input type="tel" name="phone" dir="ltr" autoComplete="tel" required />
      </Field>
      <Field label={texts.email}>
        <input type="email" name="email" dir="ltr" autoComplete="username" required />
      </Field>
      <Field label={texts.password} hint={texts.newPasswordHint}>
        <input type="password" name="password" dir="ltr" autoComplete="new-password" minLength={8} required />
      </Field>
      <FormError code={error} />
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? texts.registering : texts.register}
      </Button>
    </Form>
  )
}
