import type { ReactNode } from 'react'
import styles from './StatusBadge.module.css'

type Tone = 'neutral' | 'warning' | 'danger'
const tones: Record<Tone, string | undefined> = {
  neutral: styles.neutral,
  warning: styles.warning,
  danger: styles.danger,
}

export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return <span className={tones[tone]}>{children}</span>
}
