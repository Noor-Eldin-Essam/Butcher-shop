import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { blockAction } from './actions.ts'
import { useCustomerDialog } from './useCustomerDialog.ts'

/** Stops a customer from logging in, or lets them in again. */
export function BlockDialog() {
  const { customer, close } = useCustomerDialog()
  const result = useActionResult<typeof blockAction>()
  const isBlocked = customer.blockedAt !== null

  return (
    <Dialog title={isBlocked ? `فك البلوك عن ${customer.name}` : `بلوك لـ ${customer.name}`} onClose={close}>
      <DialogForm error={result?.error} submitLabel={isBlocked ? 'فك البلوك' : 'اعمل بلوك'} onCancel={close}>
        <input type="hidden" name="change" value={isBlocked ? 'unblock' : 'block'} />
        {isBlocked ? (
          <p>العميل هيقدر يدخل بكلمة سره ويطلب من تاني.</p>
        ) : (
          <>
            <p>العميل هيخرج من كل الأجهزة، ومش هيقدر يدخل أو يطلب بالحساب ده. تقدر تفك البلوك في أي وقت.</p>
            <p>أوردراته الموجودة هتفضل زي ما هي. لو عايز توقفها، الغيها من صفحة الأوردرات.</p>
          </>
        )}
      </DialogForm>
    </Dialog>
  )
}
