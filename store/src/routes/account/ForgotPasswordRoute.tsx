import { Link, useActionData, useLoaderData, useNavigation } from 'react-router'
import { PhoneLink } from '../../components/PhoneLink.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import { AccountPage } from './AccountPage.tsx'
import type { forgotPasswordAction } from './actions.ts'
import { ForgotPasswordForm } from './ForgotPasswordForm.tsx'
import type { forgotPasswordLoader } from './loader.ts'

/** Asks for a link by email. While the shop has no mail service, it says to call. */
export function ForgotPasswordRoute() {
  const { canResetPassword, contactPhone } = useLoaderData<typeof forgotPasswordLoader>()
  const result = useActionData<typeof forgotPasswordAction>()
  const isSubmitting = useNavigation().formMethod !== undefined
  const { language, texts } = useLanguage()
  const isSent = !isSubmitting && result?.sentTo !== undefined

  return (
    <AccountPage
      title={texts.forgotTitle}
      footer={<Link to={localizePath('/login', language)}>{texts.backToLogin}</Link>}
    >
      <div role="status">
        {isSent && (
          <p>
            {texts.linkSent} <bdi>{result.sentTo}</bdi>. {texts.linkSentHelp}
          </p>
        )}
      </div>
      {canResetPassword ? (
        !isSent && <ForgotPasswordForm error={isSubmitting ? undefined : result?.error} isSubmitting={isSubmitting} />
      ) : (
        <p>{texts.forgotByPhone}</p>
      )}
      {contactPhone && (isSent || !canResetPassword) && (
        <p>
          {texts.callShop} <PhoneLink phone={contactPhone} />
        </p>
      )}
    </AccountPage>
  )
}
