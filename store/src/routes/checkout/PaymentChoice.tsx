import type { PaymentMethod } from '../../api/orders.ts'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './PaymentChoice.module.css'

export function PaymentChoice({ methods }: { methods: PaymentMethod[] }) {
  const { texts } = useLanguage()

  return (
    <fieldset className={styles.choice}>
      <legend>{texts.payment}</legend>
      {methods.map((method) => (
        <label key={method}>
          <input type="radio" name="paymentMethod" value={method} defaultChecked={method === 'cash'} />
          <span>
            {texts.paymentMethods[method]}
            <small>{method === 'cash' ? texts.cashHint : texts.transferHint}</small>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
