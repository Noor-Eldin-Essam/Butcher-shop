import { Button } from '../../components/Button.tsx'
import { Dialog } from '../../components/Dialog.tsx'
import { FormError } from '../../components/FormError.tsx'
import { AddImages } from './AddImages.tsx'
import { MAX_IMAGES } from './imageRules.ts'
import { ProductImages } from './ProductImages.tsx'
import { getProductName } from './productName.ts'
import { UploadProgress } from './UploadProgress.tsx'
import { useCloseDialog, useProduct } from './useProduct.ts'
import { useProductImages } from './useProductImages.ts'

export function ImageDialog() {
  const product = useProduct()
  const close = useCloseDialog()
  const { upload, isBusy, problem, add, makeMain, remove } = useProductImages(product.id)
  const { imageUrls } = product

  return (
    <Dialog title={`صور ${getProductName(product)}`} onClose={close}>
      {imageUrls.length > 0 && (
        <ProductImages urls={imageUrls} disabled={isBusy} onMakeMain={makeMain} onRemove={remove} />
      )}
      {upload && <UploadProgress upload={upload} />}
      <FormError code={problem?.code} about={problem?.fileName} />
      {imageUrls.length < MAX_IMAGES ? (
        <AddImages disabled={isBusy} onChoose={add} />
      ) : (
        <p>دي أقصى حاجة: 8 صور للصنف.</p>
      )}
      <Button onClick={close}>تمام</Button>
    </Dialog>
  )
}
