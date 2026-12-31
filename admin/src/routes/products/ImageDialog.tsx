import { useState } from 'react'
import { Button } from '../../components/Button.tsx'
import { Dialog } from '../../components/Dialog.tsx'
import { FormError } from '../../components/FormError.tsx'
import styles from './ImageDialog.module.css'
import { ImageField } from './ImageField.tsx'
import { getImageProblem } from './imageRules.ts'
import { getProductName } from './productName.ts'
import { UploadProgress } from './UploadProgress.tsx'
import { useImageChange } from './useImageChange.ts'
import { useCloseDialog, useProduct } from './useProduct.ts'

export function ImageDialog() {
  const product = useProduct()
  const close = useCloseDialog()
  const [file, setFile] = useState<File | null>(null)
  const [brokenFile, setBrokenFile] = useState<File | null>(null)
  const change = useImageChange(product.id, close)
  const fileProblem = file ? (file === brokenFile ? 'invalid_image' : getImageProblem(file)) : undefined
  const choose = (chosen: File | null) => {
    setFile(chosen)
    change.clearError()
  }
  const isBusy = change.progress !== null || change.isRemoving

  return (
    <Dialog title={`صورة ${getProductName(product)}`} onClose={close}>
      <ImageField
        file={fileProblem ? null : file}
        currentUrl={product.imageUrl}
        disabled={isBusy}
        onChoose={choose}
        onBroken={setBrokenFile}
      />
      {change.progress !== null && <UploadProgress value={change.progress} />}
      <FormError code={isBusy ? undefined : (fileProblem ?? change.error)} />
      <div className={styles.buttons}>
        <Button disabled={!file || fileProblem !== undefined || isBusy} onClick={() => file && change.upload(file)}>
          احفظ الصورة
        </Button>
        {product.imageUrl && (
          <Button look="quiet" disabled={isBusy} onClick={change.remove}>
            {change.isRemoving ? 'بنمسح…' : 'امسح الصورة الحالية'}
          </Button>
        )}
        <Button look="quiet" onClick={close}>
          إلغاء
        </Button>
      </div>
    </Dialog>
  )
}
