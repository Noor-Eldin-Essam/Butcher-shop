import { useState } from 'react'
import type { StockEntry } from '../../api/products.ts'
import { Field } from '../../components/Field.tsx'
import styles from './StockFields.module.css'

const MAX_NOTE_LENGTH = 200

const reasons: { value: StockEntry['reason']; label: string; weightLabel: string; hint: string }[] = [
  { value: 'purchase', label: 'دخل ستوك', weightLabel: 'دخل كام كيلو؟', hint: 'هيتضاف على الموجود.' },
  { value: 'waste', label: 'هالك', weightLabel: 'اتلف كام كيلو؟', hint: 'هيتخصم من الموجود.' },
  {
    value: 'adjustment',
    label: 'جرد',
    weightLabel: 'الميزان بيقول كام كيلو؟',
    hint: 'اكتب الوزن كله بعد الجرد، والفرق هيتحسب لوحده.',
  },
]

export function StockFields() {
  const [selected, setSelected] = useState(reasons[0])

  return (
    <>
      <fieldset className={styles.reasons}>
        <legend>إيه اللي حصل؟</legend>
        {reasons.map((reason) => (
          <label key={reason.value}>
            <input
              type="radio"
              name="reason"
              value={reason.value}
              checked={reason === selected}
              onChange={() => setSelected(reason)}
            />
            {reason.label}
          </label>
        ))}
      </fieldset>
      <Field label={selected?.weightLabel ?? ''} hint={selected?.hint ?? ''}>
        <input name="kilos" inputMode="decimal" dir="ltr" autoComplete="off" required />
      </Field>
      <Field label="ملاحظة" hint="اختياري.">
        <input name="note" maxLength={MAX_NOTE_LENGTH} autoComplete="off" />
      </Field>
    </>
  )
}
