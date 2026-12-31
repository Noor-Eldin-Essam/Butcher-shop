import { useState } from 'react'
import { Form, Link, useActionData, useLocation, useNavigation } from 'react-router'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import { AccountPage } from './AccountPage.tsx'
import type { resetPasswordAction } from './actions.ts'

/** Where the link in the email leads. The token is after "#", and sending the form takes that out of the address. */
export function ResetPasswordRoute() {
  const { hash } = useLocation()
  const [token] = useState(hash.slice(1))
  const result = useActionData<typeof resetPasswordAction>()
  const isSubmitting = useNavigation().formMethod !== undefined
  const { language, texts } = useLanguage()

  return (
    <AccountPage
      title={texts.resetTitle}
      footer={<Link to={localizePath('/forgot-password', language)}>{texts.askForNewLink}</Link>}
    >
      <Form method="post">
        <input type="hidden" name="token" value={token} />
        <Field label={texts.newPassword} hint={texts.newPasswordHint}>
          <input type="password" name="password" dir="ltr" autoComplete="new-password" minLength={8} required />
        </Field>
        <FormError code={isSubmitting ? undefined : result?.error} />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? texts.savingPassword : texts.savePassword}
        </Button>
      </Form>
    </AccountPage>
  )
}
