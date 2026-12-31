import type { ListItem } from '../../api/catalogLists.ts'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { Field } from '../../components/Field.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import type { addProductAction } from './actions.ts'
import { ProductDetailsFields } from './ProductDetailsFields.tsx'
import { useCloseDialog, useProductsData } from './useProduct.ts'

function Choice({ name, label, items }: { name: string; label: string; items: ListItem[] }) {
  return (
    <Field label={label}>
      <select name={name} required defaultValue="">
        <option value="" disabled>
          اختار
        </option>
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.nameAr}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function NewProductDialog() {
  const { categories, variants } = useProductsData()
  const result = useActionResult<typeof addProductAction>()
  const close = useCloseDialog()

  return (
    <Dialog title="صنف جديد" onClose={close}>
      <DialogForm error={result?.error} submitLabel="ضيف الصنف" onCancel={close}>
        <Choice name="categoryId" label="النوع" items={categories} />
        <Choice name="variantId" label="التقطيعة" items={variants} />
        <ProductDetailsFields />
      </DialogForm>
    </Dialog>
  )
}
