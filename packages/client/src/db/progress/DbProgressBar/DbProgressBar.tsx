import type { ReactElement } from 'react'
import { useSyncExternalStore } from 'react'
import { getDbProgress, subscribeDbProgress } from '../dbProgress'
import { usePendingLabel } from '../usePendingLabel'
import styles from './DbProgressBar.module.css'

export function DbProgressBar(): ReactElement | null {
  const dbProgress = useSyncExternalStore(subscribeDbProgress, getDbProgress)
  const pendingLabel = usePendingLabel()
  const progress = dbProgress ?? (pendingLabel && { label: pendingLabel, done: 0, total: 0 })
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
