import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import { formatPrice } from '../../i18n/numbers.ts'
import type { paidAction } from './actions.ts'
import { useOrderDialog } from './useOrderDialog.ts'

export function PaidDialog() {
  const { order, close } = useOrderDialog()
  const result = useActionResult<typeof paidAction>()

  return (
    <Dialog title="التحويل وصل؟" onClose={close}>
      <DialogForm error={result?.error} submitLabel="أيوه، وصل" cancelLabel="لسه" onCancel={close}>
        {order.receiptAt && <p>الإيصال لوحده مش كفاية، لأن الصورة ممكن تتعدّل.</p>}
        <p>اتأكد من حسابك إن {formatPrice(order.total)} وصلوا. بعد كده الأوزان والإجمالي ما بيتعدّلوش.</p>
      </DialogForm>
    </Dialog>
  )
}
