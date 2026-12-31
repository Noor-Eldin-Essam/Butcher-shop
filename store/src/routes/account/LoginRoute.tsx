import { Link, useActionData, useLocation, useNavigation } from 'react-router'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import { AccountPage } from './AccountPage.tsx'
import type { loginAction } from './actions.ts'
import { LoginForm } from './LoginForm.tsx'

export function LoginRoute() {
  const result = useActionData<typeof loginAction>()
  const isSubmitting = useNavigation().formMethod !== undefined
  const { search } = useLocation()
  const { language, texts } = useLanguage()

  return (
    <AccountPage
      title={texts.loginTitle}
      footer={
        <>
          <p>
            {texts.noAccount} <Link to={localizePath('/register', language) + search}>{texts.goToRegister}</Link>
          </p>
          <p>
            <Link to={localizePath('/forgot-password', language)}>{texts.forgotPassword}</Link>
          </p>
        </>
      }
    >
      <LoginForm error={isSubmitting ? undefined : result?.error} isSubmitting={isSubmitting} />
    </AccountPage>
  )
}
