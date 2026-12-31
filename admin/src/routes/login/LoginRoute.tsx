import { useActionData, useNavigation } from 'react-router'
import type { loginAction } from './action.ts'
import { LoginForm } from './LoginForm.tsx'
import styles from './LoginRoute.module.css'
import { ScaleDial } from './ScaleDial.tsx'

export function LoginRoute() {
  const result = useActionData<typeof loginAction>()
  const isSubmitting = useNavigation().state !== 'idle'

  return (
    <main className={styles.page}>
      <div className={styles.wall}>
        <div className={styles.scale}>
          <ScaleDial />
        </div>
      </div>
      <div className={styles.panel}>
        <LoginForm error={isSubmitting ? undefined : result?.error} isSubmitting={isSubmitting} />
      </div>
    </main>
  )
}
