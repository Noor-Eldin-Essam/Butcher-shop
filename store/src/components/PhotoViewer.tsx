import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { useBackToClose } from '../hooks/useBackToClose.ts'
import { useIsZoomed } from '../hooks/useIsZoomed.ts'
import { useLanguage } from '../hooks/useLanguage.ts'
import { useSwipeDown } from '../hooks/useSwipeDown.ts'
import { formatCount } from '../i18n/format.ts'
import styles from './PhotoViewer.module.css'
import { TurnButton } from './TurnButton.tsx'

/**
 * Photos over the whole screen, one at a time. They are in a strip that scrolls, so a finger turns them without any
 * code. It closes with its button, a touch around the photo, a pull down, Escape, or the phone's back button.
 */
export function PhotoViewer({ title, urls, onClose }: { title: string; urls: string[]; onClose: () => void }) {
  const { language, texts } = useLanguage()
  const dialog = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLUListElement>(null)
  const [index, setIndex] = useState(0)
  const isZoomed = useIsZoomed()
  const finishClosing = useBackToClose(onClose)
  // Closing the dialog first gives focus back to what opened it. The rest is in its onClose
  const close = () => dialog.current?.close()
  const pull = useSwipeDown(close)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  const show = (next: number) => strip.current?.children[next]?.scrollIntoView({ block: 'nearest', inline: 'center' })

  const turnByKey = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const isNext = (event.key === 'ArrowLeft') === (language === 'ar')
    show(index + (isNext ? 1 : -1))
  }

  const closeAroundPhoto = ({ target }: MouseEvent) => {
    if (!(target instanceof HTMLImageElement)) close()
  }

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-label={title}
      onKeyDown={turnByKey}
      onClose={(event) => {
        // The event comes late: by then StrictMode may have opened the dialog again
        if (!event.currentTarget.open) finishClosing()
      }}
    >
      <div className={styles.bar}>
        <h2>{title}</h2>
        <button type="button" className={styles.close} onClick={close}>
          {texts.closePhotos}
        </button>
      </div>
      <ul
        ref={strip}
        className={isZoomed ? styles.zoomedStrip : styles.strip}
        style={{ translate: `0 ${pull.distance}px` }}
        data-pulled={pull.distance > 0 || undefined}
        onClick={closeAroundPhoto}
        {...pull.handlers}
        // In Arabic the strip goes to the left, where the numbers are negative
        onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => setIndex(Math.round(Math.abs(scrollLeft) / clientWidth))}
      >
        {urls.map((url, position) => (
          <li key={url}>
            <img src={url} alt={`${texts.photo} ${formatCount(position + 1, language)}`} />
          </li>
        ))}
      </ul>
      {urls.length > 1 && (
        <div className={styles.bar}>
          <TurnButton to="previous" disabled={index === 0} onClick={() => show(index - 1)} />
          <p role="status">
            {formatCount(index + 1, language)} {texts.of} {formatCount(urls.length, language)}
          </p>
          <TurnButton to="next" disabled={index === urls.length - 1} onClick={() => show(index + 1)} />
        </div>
      )}
    </dialog>
  )
}
