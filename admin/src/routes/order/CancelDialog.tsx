import { useActionData } from 'react-router'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { formatCount, formatPrice } from '../../i18n/numbers.ts'
import type { cancelAction } from './actions.ts'
import { useOrderDialog } from './useOrderDialog.ts'

export function CancelDialog() {
  const { order, close } = useOrderDialog()
  const result = useActionData<typeof cancelAction>()

  return (
    <Dialog title={`إلغاء أوردر ${formatCount(order.id)}`} onClose={close}>
      <DialogForm error={result?.error} submitLabel="الغي الأوردر" cancelLabel="ارجع" onCancel={close}>
        <p>الوزن كله هيرجع للستوك، والإلغاء ما بيترجعش فيه. كلّم العميل الأول.</p>
        <p>لو اللحمة اتقطعت ومش هتتباع، سجّلها هالك من ستوك الصنف بعد الإلغاء.</p>
        {order.paidAt && <p>الأوردر ده مدفوع: لازم ترجّع للعميل {formatPrice(order.total)} بنفسك.</p>}
      </DialogForm>
    </Dialog>
  )
}
