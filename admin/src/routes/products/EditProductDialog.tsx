import { useActionData } from 'react-router'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import type { editProductAction } from './actions.ts'
import styles from './EditProductDialog.module.css'
import { ProductDetailsFields } from './ProductDetailsFields.tsx'
import { getProductName } from './productName.ts'
import { useCloseDialog, useProduct } from './useProduct.ts'

export function EditProductDialog() {
  const product = useProduct()
  const result = useActionData<typeof editProductAction>()
  const close = useCloseDialog()

  return (
    <Dialog title={`تعديل ${getProductName(product)}`} onClose={close}>
      <DialogForm error={result?.error} submitLabel="احفظ التعديل" onCancel={close}>
        <ProductDetailsFields initial={product} />
        <label className={styles.visible}>
          <input type="checkbox" name="isActive" defaultChecked={product.isActive} />
          ظاهر في المتجر
        </label>
      </DialogForm>
    </Dialog>
  )
}
