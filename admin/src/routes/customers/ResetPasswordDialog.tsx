import { useLocation, useNavigate, useParams, useRouteLoaderData } from 'react-router'
import { ApiError } from '../../api/client.ts'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { resetPasswordAction } from './actions.ts'
import { CUSTOMERS_ROUTE } from './routeId.ts'
import type { customersLoader } from './loader.ts'
import { NewPassword } from './NewPassword.tsx'

export function ResetPasswordDialog() {
  const { id } = useParams()
  const { search } = useLocation()
  const customers = useRouteLoaderData<typeof customersLoader>(CUSTOMERS_ROUTE)?.customers
  const customer = customers?.find((candidate) => String(candidate.id) === id)
  const result = useActionResult<typeof resetPasswordAction>()
  const navigate = useNavigate()
  const close = () => void navigate(`/customers${search}`)

  if (!customer) throw new ApiError('not_found')

  return (
    <Dialog title={`كلمة سر جديدة لـ ${customer.name}`} onClose={close}>
      {result && 'password' in result ? (
        <NewPassword password={result.password} onDone={close} />
      ) : (
        <DialogForm error={result?.error} submitLabel="اعمل كلمة سر جديدة" onCancel={close}>
          <p>كلمة السر القديمة هتقف، والعميل هيخرج من كل الأجهزة. اتأكد إن اللي بيكلمك هو صاحب الحساب.</p>
        </DialogForm>
      )}
    </Dialog>
  )
}
