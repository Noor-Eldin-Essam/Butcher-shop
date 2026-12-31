import { Field } from '../../components/Field.tsx'
import { useLanguage } from '../../hooks/useLanguage.ts'
import styles from './AddressFields.module.css'

/** The lengths are the server's, in routes/store/orders.ts. */
export function AddressFields({ title }: { title: string }) {
  const { texts } = useLanguage()
  const { area, street, building, floor, apartment, landmark } = texts.addressParts

  return (
    <fieldset className={styles.address}>
      <legend>{title}</legend>
      <Field label={area}>
        <input name="area" autoComplete="address-level3" maxLength={80} required />
      </Field>
      <Field label={street}>
        <input name="street" autoComplete="address-line1" maxLength={300} required />
      </Field>
      <div className={styles.numbers}>
        <Field label={building}>
          <input name="building" autoComplete="off" maxLength={30} required />
        </Field>
        <Field label={floor}>
          <input name="floor" autoComplete="off" maxLength={30} />
        </Field>
        <Field label={apartment}>
          <input name="apartment" autoComplete="off" maxLength={30} />
        </Field>
      </div>
      <p className={styles.hint}>{texts.villaHint}</p>
      <Field label={landmark} hint={texts.landmarkHint}>
        <input name="landmark" autoComplete="off" maxLength={150} />
      </Field>
    </fieldset>
  )
}
