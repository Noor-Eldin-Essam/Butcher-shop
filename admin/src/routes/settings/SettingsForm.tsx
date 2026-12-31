import { Form } from 'react-router'
import type { ApiErrorCode } from '../../api/client.ts'
import type { Settings } from '../../api/settings.ts'
import { Button } from '../../components/Button.tsx'
import { Checkbox } from '../../components/Checkbox.tsx'
import { Field } from '../../components/Field.tsx'
import { FormError } from '../../components/FormError.tsx'
import { toPriceInput } from '../../i18n/numbers.ts'
import styles from './SettingsForm.module.css'
import { TransferAccounts } from './TransferAccounts.tsx'

type SettingsFormProps = {
  settings: Settings
  error: ApiErrorCode | undefined
  isSaved: boolean
  isSubmitting: boolean
}

export function SettingsForm({ settings, error, isSaved, isSubmitting }: SettingsFormProps) {
  const { deliveryFee } = settings

  return (
    <Form method="post" className={styles.form}>
      <section className={styles.card}>
        <h2>استقبال الأوردرات</h2>
        <Checkbox name="acceptingOrders" label="المتجر بيستقبل أوردرات" defaultChecked={settings.acceptingOrders} />
        <p className={styles.note}>لما يبقى مقفول، العملاء بيشوفوا الأصناف والأسعار وما يقدروش يطلبوا.</p>
        <Field label="رقم المحل" hint="بيظهر للعملاء. لازم يتكتب قبل ما تفتح الاستقبال.">
          <input
            type="tel"
            name="contactPhone"
            dir="ltr"
            autoComplete="off"
            maxLength={30}
            defaultValue={settings.contactPhone ?? ''}
          />
        </Field>
      </section>
      <section className={styles.card}>
        <h2>التوصيل</h2>
        <Field label="سعر التوصيل بالجنيه" hint="سعر واحد لكل العملاء. لو التوصيل مجاني، اكتب 0.">
          <input
            name="deliveryFee"
            inputMode="decimal"
            dir="ltr"
            autoComplete="off"
            defaultValue={deliveryFee === null ? '' : toPriceInput(deliveryFee)}
          />
        </Field>
        <Field label="مناطق التوصيل بالعربي" hint="بتظهر للعميل في السلة، زي: المعادي ودجلة وزهراء المعادي.">
          <textarea name="deliveryAreaAr" rows={2} maxLength={200} defaultValue={settings.deliveryAreaAr ?? ''} />
        </Field>
        <Field label="مناطق التوصيل بالإنجليزي">
          <textarea
            name="deliveryAreaEn"
            rows={2}
            dir="ltr"
            maxLength={200}
            defaultValue={settings.deliveryAreaEn ?? ''}
          />
        </Field>
      </section>
      <TransferAccounts settings={settings} />
      <FormError code={error} />
      <div className={styles.save}>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'بنحفظ…' : 'احفظ الإعدادات'}
        </Button>
        <span role="status">{isSaved && 'اتحفظت، والمتجر شغال بيها دلوقتي.'}</span>
      </div>
    </Form>
  )
}
