import { useLoaderData } from 'react-router'
import { Dialog } from '../../components/Dialog.tsx'
import { DialogForm } from '../../components/DialogForm.tsx'
import { useActionResult } from '../../hooks/useActionResult.ts'
import { formatWeight } from '../../i18n/numbers.ts'
import type { stockAction } from './actions.ts'
import type { stockLoader } from './loader.ts'
import { getProductName } from './productName.ts'
import { StockFields } from './StockFields.tsx'
import { StockHistory } from './StockHistory.tsx'
import { useCloseDialog, useProduct } from './useProduct.ts'

export function StockDialog() {
  const product = useProduct()
  const movements = useLoaderData<typeof stockLoader>()
  const result = useActionResult<typeof stockAction>()
  const close = useCloseDialog()

  return (
    <Dialog title={`ستوك ${getProductName(product)}`} onClose={close}>
      <p>
        الموجود دلوقتي: <strong>{formatWeight(product.stockGrams)}</strong>
      </p>
      <DialogForm error={result?.error} submitLabel="سجّل" onCancel={close}>
        <StockFields />
      </DialogForm>
      <StockHistory movements={movements} />
    </Dialog>
  )
}
