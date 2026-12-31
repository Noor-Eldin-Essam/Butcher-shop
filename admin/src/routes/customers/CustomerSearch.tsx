import { Form } from 'react-router'
import { Button } from '../../components/Button.tsx'
import { Field } from '../../components/Field.tsx'
import styles from './CustomerSearch.module.css'

/** Puts the text in the address, and the page loads what matches it. */
export function CustomerSearch({ initialText }: { initialText: string }) {
  return (
    <Form role="search" action="/customers" className={styles.search}>
      <Field label="الاسم أو الموبايل أو الإيميل">
        <input type="search" name="search" dir="auto" maxLength={254} autoComplete="off" defaultValue={initialText} />
      </Field>
      <Button type="submit" look="quiet">
        دوّر
      </Button>
    </Form>
  )
}
