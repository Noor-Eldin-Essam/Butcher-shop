import { useFetcher } from 'react-router'
import { getReceiptUrl } from '../../api/orders.ts'
import { FormError } from '../../components/FormError.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { localizePath } from '../../i18n/language.ts'
import type { receiptAction } from './action.ts'
import { IMAGE_TYPES } from './imageRules.ts'
import styles from './ReceiptUpload.module.css'

/** The customer's picture of the transfer. Choosing one sends it, and another one takes its place. */
export function ReceiptUpload({ id, receiptAt }: { id: number; receiptAt: string | null }) {
  const { language, texts } = useLanguage()
  const { data, state, submit } = useFetcher<typeof receiptAction>()
  const isSending = state !== 'idle'

  const send = (input: HTMLInputElement) => {
    const file = input.files?.[0]
    if (!file) return
    const form = new FormData()
    form.set('receipt', file)
    // Choosing the same file again has to count as a choice
    input.value = ''
    void submit(form, {
      method: 'post',
      action: localizePath(`/orders/${id}/receipt`, language),
      encType: 'multipart/form-data',
    })
  }

  return (
    <div className={styles.upload}>
      <div role="status">{receiptAt && <p>{texts.receiptSent}</p>}</div>
      {receiptAt && <img src={getReceiptUrl({ id, receiptAt })} alt={texts.receipt} />}
      <FormError code={isSending ? undefined : data?.error} />
      <label className={styles.choose} aria-busy={isSending}>
        {isSending ? texts.receiptSending : receiptAt ? texts.receiptReplace : texts.receiptAdd}
        <input
          type="file"
          accept={IMAGE_TYPES.join()}
          disabled={isSending}
          onChange={(event) => send(event.currentTarget)}
        />
      </label>
      <p className={styles.hint}>{texts.receiptHint}</p>
    </div>
  )
}
