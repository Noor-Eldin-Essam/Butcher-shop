import { Form } from 'react-router'
import { Button } from '../../components/Button.tsx'
import styles from './LoginForm.module.css'

export function LoginForm({ error, isSubmitting }: { error: string | undefined; isSubmitting: boolean }) {
  return (
    <Form method="post" className={styles.form}>
      <h1>دخول لوحة الإدارة</h1>
      <label className={styles.field}>
        الإيميل
        <input type="email" name="email" dir="ltr" autoComplete="username" required />
      </label>
      <label className={styles.field}>
        كلمة السر
        <input type="password" name="password" dir="ltr" autoComplete="current-password" required />
      </label>
      <div role="alert" className={styles.alert}>{error && <p className={styles.error}>{error}</p>}</div>
      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'بندخّلك…' : 'دخول'}
      </Button>
    </Form>
  )
}
