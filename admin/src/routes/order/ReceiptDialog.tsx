import { ApiError } from '../../api/client.ts'
import { getReceiptUrl } from '../../api/orders.ts'
import { Button } from '../../components/Button.tsx'
import { Dialog } from '../../components/Dialog.tsx'
import styles from './ReceiptDialog.module.css'
import { useOrderDialog } from './useOrderDialog.ts'

export function ReceiptDialog() {
  const {
    order: { id, receiptAt },
    close,
  } = useOrderDialog()
  if (!receiptAt) throw new ApiError('not_found')
  const url = getReceiptUrl({ id, receiptAt })

  return (
    <Dialog title="إيصال التحويل" closedby="any" onClose={close}>
      <a href={url} target="_blank" rel="noreferrer" className={styles.full}>
        <img src={url} alt="الإيصال اللي العميل بعته" />
        افتحه بالحجم الكامل
      </a>
      <Button onClick={close}>تمام</Button>
    </Dialog>
  )
}
