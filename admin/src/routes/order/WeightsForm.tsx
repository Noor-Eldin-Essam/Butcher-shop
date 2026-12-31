import { useFetcher } from 'react-router'
import type { OrderItem } from '../../api/orders.ts'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { formatPrice, formatWeight, toWeightInput } from '../../i18n/numbers.ts'
import { WEIGHT_FIELD } from './actions.ts'
import type { weightsAction } from './actions.ts'
import styles from './WeightsForm.module.css'

type WeightsFormProps = { items: OrderItem[]; isWeighed: boolean; hasReceipt: boolean }

/** The weight of each item after cutting. Saving works out the total again. */
export function WeightsForm({ items, isWeighed, hasReceipt }: WeightsFormProps) {
  // A fetcher, so its error stays here and does not mix with the error of the step under it
  const { Form, data, state } = useFetcher<typeof weightsAction>()
  const isSaving = state !== 'idle'
  const unusual = data && 'unusual' in data ? data.unusual : undefined
  const label = unusual ? 'الأوزان صح، احفظها' : isWeighed ? 'احفظ الأوزان من جديد' : 'احفظ الأوزان'

  return (
    <Form method="post" action="weights" className={styles.form}>
      {items.map((item) => (
        <Field
          key={item.id}
          label={`${item.name}: الوزن الفعلي بالكيلو`}
          hint={`المطلوب ${formatWeight(item.requestedGrams)} · ${formatPrice(item.pricePerKg)} للكيلو${
            item.actualGrams === null ? '' : ` · السعر ${formatPrice(item.lineTotal)}`
          }`}
        >
          <input
            name={`${WEIGHT_FIELD}${item.id}`}
            inputMode="decimal"
            dir="ltr"
            autoComplete="off"
            required
            defaultValue={item.actualGrams === null ? '' : toWeightInput(item.actualGrams)}
          />
        </Field>
      ))}
      {unusual && <input type="hidden" name="unusual" value={unusual} />}
      {hasReceipt && <p>العميل بعت إيصال بالمبلغ الحالي. لو غيّرت الأوزان، كلّمه عشان الفرق.</p>}
      <FormError code={isSaving ? undefined : data?.error} />
      <div>
        <Button type="submit" look={isWeighed && !unusual ? 'quiet' : 'main'} disabled={isSaving}>
          {isSaving ? 'بنحفظ…' : label}
        </Button>
      </div>
    </Form>
  )
}
