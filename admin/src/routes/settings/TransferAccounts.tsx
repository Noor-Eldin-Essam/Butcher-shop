import type { Settings } from '../../api/settings.ts'
import { Field } from '../../components/Field.tsx'
import styles from './SettingsForm.module.css'

const NAME_HINT = 'عشان العميل يتأكد إنه بيحوّل للحساب الصح.'

/** Two ways to transfer. Customers see each one only when it has an account. */
export function TransferAccounts({ settings }: { settings: Settings }) {
  return (
    <>
      <section className={styles.card}>
        <h2>الدفع بإنستاباي</h2>
        <Field label="عنوان إنستاباي" hint="زي name@instapay. لو سيبته فاضي، إنستاباي مش هيظهر للعميل.">
          <input
            name="instapayAccount"
            dir="ltr"
            autoComplete="off"
            maxLength={100}
            defaultValue={settings.instapayAccount ?? ''}
          />
        </Field>
        <Field label="اسم صاحب حساب إنستاباي" hint={NAME_HINT}>
          <input name="instapayName" autoComplete="off" maxLength={80} defaultValue={settings.instapayName ?? ''} />
        </Field>
      </section>
      <section className={styles.card}>
        <h2>الدفع بمحفظة موبايل</h2>
        <Field label="رقم المحفظة" hint="فودافون كاش أو غيرها. لو سيبته فاضي، المحفظة مش هتظهر للعميل.">
          <input
            type="tel"
            name="walletNumber"
            dir="ltr"
            autoComplete="off"
            maxLength={30}
            defaultValue={settings.walletNumber ?? ''}
          />
        </Field>
        <Field label="اسم صاحب المحفظة" hint={NAME_HINT}>
          <input name="walletName" autoComplete="off" maxLength={80} defaultValue={settings.walletName ?? ''} />
        </Field>
      </section>
    </>
  )
}
