import { useActionData } from 'react-router'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { formatPrice } from '../../i18n/numbers.ts'
import type { paidAction } from './actions.ts'
import { useOrderDialog } from './useOrderDialog.ts'

export function PaidDialog() {
  const { order, close } = useOrderDialog()
  const result = useActionData<typeof paidAction>()

  return (
    <Dialog title="التحويل وصل؟" onClose={close}>
      <DialogForm error={result?.error} submitLabel="أيوه، وصل" cancelLabel="لسه" onCancel={close}>
        <p>اتأكد من حسابك إن {formatPrice(order.total)} وصلوا. بعد كده الأوزان والإجمالي ما بيتعدّلوش.</p>
      </DialogForm>
    </Dialog>
  )
}
