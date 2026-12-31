import { Link, useActionData, useNavigation } from 'react-router'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { useLoginPath } from '../../hooks/useLoginPath.ts'
import { AccountPage } from './AccountPage.tsx'
import type { registerAction } from './actions.ts'
import { RegisterForm } from './RegisterForm.tsx'

export function RegisterRoute() {
  const result = useActionData<typeof registerAction>()
  const isSubmitting = useNavigation().formMethod !== undefined
  const loginPath = useLoginPath()
  const { texts } = useLanguage()

  return (
    <AccountPage
      title={texts.registerTitle}
      intro={texts.registerIntro}
      footer={
        <p>
          {texts.haveAccount} <Link to={loginPath}>{texts.goToLogin}</Link>
        </p>
      }
    >
      <RegisterForm error={isSubmitting ? undefined : result?.error} isSubmitting={isSubmitting} />
    </AccountPage>
  )
}
