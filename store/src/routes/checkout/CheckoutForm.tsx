import type { ReactNode } from 'react'
import { Form } from 'react-router'
import type { SavedAddress } from '../../api/addresses.ts'
import type { User } from '../../api/auth.ts'
import type { ApiErrorCode } from '../../api/client.ts'
import type { PaymentMethod } from '../../api/orders.ts'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import { AddressChoice } from './AddressChoice.tsx'
import styles from './CheckoutForm.module.css'
import type { OrderDraft } from './loader.ts'
import { PaymentChoice } from './PaymentChoice.tsx'

type CheckoutFormProps = {
  user: User
  draft: OrderDraft
  savedAddresses: SavedAddress[]
  paymentMethods: PaymentMethod[]
  error: ApiErrorCode | undefined
  /** The products the error is about, if any */
  errorProducts: string[]
  isSubmitting: boolean
  summary: ReactNode
}

export function CheckoutForm(props: CheckoutFormProps) {
  const { user, draft, savedAddresses, paymentMethods, error, errorProducts, isSubmitting, summary } = props
  const { texts } = useLanguage()

  return (
    <Form method="post" className={styles.form}>
      <input type="hidden" name="draft" value={JSON.stringify(draft)} />
      <section className={styles.card}>
        <h2>{texts.deliveryDetails}</h2>
        <Field label={texts.name}>
          <input name="contactName" autoComplete="name" defaultValue={user.name} maxLength={80} required />
        </Field>
        <Field label={texts.phone} hint={texts.phoneHint}>
          <input
            type="tel"
            name="contactPhone"
            dir="ltr"
            autoComplete="tel"
            defaultValue={user.phone ?? undefined}
            required
          />
        </Field>
        <AddressChoice saved={savedAddresses} />
        <Field label={texts.notes} hint={texts.notesHint}>
          <textarea name="notes" rows={2} maxLength={300} />
        </Field>
        <PaymentChoice methods={paymentMethods} />
      </section>
      <section className={styles.card}>
        {summary}
        <FormError code={error} products={errorProducts} />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? texts.placingOrder : texts.placeOrder}
        </Button>
      </section>
    </Form>
  )
}
