import styles from './MeatStamp.module.css'

/** Stands in for a photo that is missing or does not load: the red ink stamp that inspected meat carries. The card already says what it is. */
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
