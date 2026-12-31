import styles from './ScaleDial.module.css'

const MAX_KILOS = 4
const TICKS_PER_KILO = 4 // meat is sold by the quarter kilo
const SWEEP = 240 // degrees, with the gap at the bottom

const angleOf = (kilos: number) => (kilos / MAX_KILOS) * SWEEP - SWEEP / 2
const numberFormat = new Intl.NumberFormat('ar-EG')

const ticks = Array.from({ length: MAX_KILOS * TICKS_PER_KILO + 1 }, (_, index) => index / TICKS_PER_KILO)
const numbers = Array.from({ length: MAX_KILOS + 1 }, (_, kilos) => {
  const radians = (angleOf(kilos) * Math.PI) / 180
  return { kilos, x: 160 + 92 * Math.sin(radians), y: 160 - 92 * Math.cos(radians) }
})

/** The shop's scale, with its needle on the shop's name: a kilo and a quarter. */
export function ScaleDial() {
  return (
    <svg className={styles.dial} viewBox="0 0 320 320" role="img" aria-label="كيلو وربع">
      <circle className={styles.rim} cx="160" cy="160" r="156" />
      <circle className={styles.face} cx="160" cy="160" r="144" />
      {ticks.map((kilos) => (
        <line
          key={kilos}
          className={Number.isInteger(kilos) ? styles.kilo : styles.quarter}
          x1="160"
          x2="160"
          y1="28"
          y2={Number.isInteger(kilos) ? 50 : 40}
          transform={`rotate(${angleOf(kilos)} 160 160)`}
        />
      ))}
      {numbers.map(({ kilos, x, y }) => (
        <text key={kilos} className={styles.number} x={x} y={y}>
          {numberFormat.format(kilos)}
        </text>
      ))}
      <text className={styles.name} x="160" y="250">
        كيلو وربع
      </text>
      <g className={styles.needle} style={{ rotate: `${angleOf(1.25)}deg` }}>
        <path d="M160 42 L165 160 L160 186 L155 160 Z" />
        <circle cx="160" cy="160" r="11" />
      </g>
    </svg>
  )
}
