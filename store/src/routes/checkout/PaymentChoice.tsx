import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './PaymentChoice.module.css'

export function PaymentChoice({ canPayByTransfer }: { canPayByTransfer: boolean }) {
  const { texts } = useLanguage()

  return (
    <fieldset className={styles.choice}>
      <legend>{texts.payment}</legend>
      <label>
        <input type="radio" name="paymentMethod" value="cash" defaultChecked />
        <span>
          {texts.paymentMethods.cash}
          <small>{texts.cashHint}</small>
        </span>
      </label>
      {canPayByTransfer && (
        <label>
          <input type="radio" name="paymentMethod" value="transfer" />
          <span>
            {texts.paymentMethods.transfer}
            <small>{texts.transferHint}</small>
          </span>
        </label>
      )}
    </fieldset>
  )
}
