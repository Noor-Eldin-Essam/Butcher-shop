import { Checkbox } from '../../components/Checkbox.tsx'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { editProductAction } from './actions.ts'
import { ProductDetailsFields } from './ProductDetailsFields.tsx'
import { getProductName } from './productName.ts'
import { useCloseDialog, useProduct } from './useProduct.ts'

export function EditProductDialog() {
  const product = useProduct()
  const result = useActionResult<typeof editProductAction>()
  const close = useCloseDialog()

  return (
    <Dialog title={`تعديل ${getProductName(product)}`} onClose={close}>
      <DialogForm error={result?.error} submitLabel="احفظ التعديل" onCancel={close}>
        <ProductDetailsFields initial={product} />
        <Checkbox name="isActive" label="ظاهر في المتجر" defaultChecked={product.isActive} />
      </DialogForm>
    </Dialog>
  )
}
