import { useEffect, useId, useRef } from 'react'
import type { ComponentProps, ReactNode } from 'react'
import styles from './Dialog.module.css'

type DialogProps = {
  title: string
  /** 'any': also with a touch outside it. Only when there is nothing typed to lose */
  closedby?: ComponentProps<'dialog'>['closedby']
  onClose: () => void
  children: ReactNode
}

/** Opens as soon as it is on the page. The browser keeps focus inside, and gives it back at the end. */
export function Dialog({ title, closedby, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      closedby={closedby}
      onClose={(event) => {
        // The event comes late: by then StrictMode may have opened the dialog again
        if (!event.currentTarget.open) onClose()
      }}
    >
      <h1 id={titleId}>{title}</h1>
      {children}
    </dialog>
  )
}
