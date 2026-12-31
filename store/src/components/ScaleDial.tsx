import { useLanguage } from '../hooks/useLanguage.ts'
import { formatCount } from '../i18n/format.ts'
import { getAngle, getDialKilos } from './scale.ts'
import styles from './ScaleDial.module.css'

const TICKS = Array.from({ length: 17 }, (_, index) => index / 16)
const NUMBERS = [0, 1, 2, 3, 4].map((quarter) => {
  const radians = (getAngle(quarter, 4) * Math.PI) / 180
  return { part: quarter / 4, x: 160 + 92 * Math.sin(radians), y: 160 - 92 * Math.cos(radians) }
})

type ScaleDialProps = {
  grams: number
  /** Too small to read, so without the numbers and the name */
  isSmall?: boolean
}

/** The shop's scale. It is a picture: the weight has to be written next to it. */
export function ScaleDial({ grams, isSmall = false }: ScaleDialProps) {
  const { language } = useLanguage()
  const kilos = grams / 1000
  const dialKilos = getDialKilos(kilos)

  return (
    <svg className={styles.dial} data-small={isSmall || undefined} viewBox="0 0 320 320" aria-hidden="true">
      <circle className={styles.rim} cx="160" cy="160" r="156" />
      <circle className={styles.face} cx="160" cy="160" r={isSmall ? 132 : 142} />
      {TICKS.filter((part) => !isSmall || Number.isInteger(part * 4)).map((part) => (
        <line
          key={part}
          className={Number.isInteger(part * 4) ? styles.long : styles.short}
          x1="160"
          x2="160"
          y1={isSmall ? 44 : 30}
          y2={isSmall ? 76 : Number.isInteger(part * 4) ? 52 : 42}
          transform={`rotate(${getAngle(part, 1)} 160 160)`}
        />
      ))}
      {!isSmall && (
        <>
          {NUMBERS.map(({ part, x, y }) => (
            <text key={part} className={styles.number} x={x} y={y}>
              {formatCount(part * dialKilos, language)}
            </text>
          ))}
          <text className={styles.name} x="160" y="256">
            كيلو وربع
          </text>
        </>
      )}
      <g className={styles.needle} style={{ rotate: `${getAngle(kilos, dialKilos)}deg` }}>
        <path d={isSmall ? 'M160 40 L172 160 L160 196 L148 160 Z' : 'M160 42 L165 160 L160 186 L155 160 Z'} />
        <circle cx="160" cy="160" r={isSmall ? 22 : 11} />
      </g>
    </svg>
  )
}
