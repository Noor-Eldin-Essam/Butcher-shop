import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { resetPasswordAction } from './actions.ts'
import { NewPassword } from './NewPassword.tsx'
import { useCustomerDialog } from './useCustomerDialog.ts'

export function ResetPasswordDialog() {
  const { customer, close } = useCustomerDialog()
  const result = useActionResult<typeof resetPasswordAction>()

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
