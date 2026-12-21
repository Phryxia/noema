import type { ReactElement } from 'react'
import { useLongDbProgress } from '../useLongDbProgress'
import styles from './DbProgressBar.module.css'

export function DbProgressBar(): ReactElement | null {
  const progress = useLongDbProgress()
  if (!progress) {
    return null
  }
  const { label, done, total } = progress
  return (
    <div className={`pico ${styles.root}`} role="status">
      <small>
        {label}
        {total > 0 && ` ${done.toLocaleString()} / ${total.toLocaleString()}`}
      </small>
      {total > 0 ? <progress value={done} max={total} /> : <progress />}
    </div>
  )
}
