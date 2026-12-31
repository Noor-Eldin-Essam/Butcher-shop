import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import { formatCount, formatPrice } from '../../i18n/numbers.ts'
import type { cancelAction } from './actions.ts'
import { hasNewReceipt } from './payment.ts'
import { useOrderDialog } from './useOrderDialog.ts'

export function CancelDialog() {
  const { order, close } = useOrderDialog()
  const result = useActionResult<typeof cancelAction>()

  return (
    <Dialog title={`إلغاء أوردر ${formatCount(order.id)}`} onClose={close}>
      <DialogForm error={result?.error} submitLabel="الغي الأوردر" cancelLabel="ارجع" onCancel={close}>
        <p>الوزن كله هيرجع للستوك، والإلغاء ما بيترجعش فيه. كلّم العميل الأول.</p>
        <p>لو اللحمة اتقطعت ومش هتتباع، سجّلها هالك من ستوك الصنف بعد الإلغاء.</p>
        {hasNewReceipt(order) && (
          <p>العميل بعت إيصال تحويل. راجع حسابك الأول: لو الفلوس وصلت، سجّلها قبل الإلغاء عشان ما ننساش نرجّعها.</p>
        )}
        {order.paidAt && <p>الأوردر ده مدفوع: لازم ترجّع للعميل {formatPrice(order.total)} بنفسك.</p>}
      </DialogForm>
    </Dialog>
  )
}
