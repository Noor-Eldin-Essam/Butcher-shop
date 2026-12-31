import type { ProductDetails } from '../../api/products.ts'
import { Field } from '../../components/Field.tsx'
import { toPriceInput } from '../../i18n/numbers.ts'

const MAX_DESCRIPTION_LENGTH = 500

/** The fields that adding and editing have in common. */
export function ProductDetailsFields({ initial }: { initial?: ProductDetails }) {
  return (
    <>
      <Field label="سعر الكيلو بالجنيه">
        <input
          name="price"
          inputMode="decimal"
          dir="ltr"
          autoComplete="off"
          required
          defaultValue={initial && toPriceInput(initial.pricePerKg)}
        />
      </Field>
      <Field label="وصف بالعربي" hint="اختياري. بيظهر للعميل في المتجر.">
        <textarea
          name="descriptionAr"
          rows={2}
          maxLength={MAX_DESCRIPTION_LENGTH}
          defaultValue={initial?.descriptionAr ?? ''}
        />
      </Field>
      <Field label="وصف بالإنجليزي" hint="اختياري. بيظهر للي بيستخدم المتجر بالإنجليزي.">
        <textarea
          name="descriptionEn"
          rows={2}
          dir="ltr"
          maxLength={MAX_DESCRIPTION_LENGTH}
          defaultValue={initial?.descriptionEn ?? ''}
        />
      </Field>
    </>
  )
}
