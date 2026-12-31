import styles from './Awning.module.css'

/** The striped cloth over the shop's window. */
export function Awning() {
  return (
    <div className={styles.shadow} aria-hidden="true">
      <div className={styles.cloth} />
    </div>
  )
}
