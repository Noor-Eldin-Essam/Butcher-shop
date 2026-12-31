import styles from './MeatStamp.module.css'

/** Stands in for a missing photo: the red ink stamp that inspected meat carries. The card already says what it is. */
export function MeatStamp({ text }: { text: string }) {
  return (
    <div className={styles.stamp} aria-hidden="true">
      <span className={styles.shop} lang="ar">
        كيلو وربع
      </span>
      <span className={styles.text}>{text}</span>
    </div>
  )
}
