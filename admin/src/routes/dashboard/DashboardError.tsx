import { LoadError } from '../../components/LoadError.tsx'
import styles from './FullPage.module.css'

export function DashboardError() {
  return (
    <main className={styles.page}>
      <LoadError title="اللوحة ما فتحتش" />
    </main>
  )
}
