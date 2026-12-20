import type { ReactElement } from 'react'
import { useSyncExternalStore } from 'react'
import { getDbProgress, subscribeDbProgress } from '../dbProgress'
import styles from './DbProgressBar.module.css'

export function DbProgressBar(): ReactElement | null {
  const progress = useSyncExternalStore(subscribeDbProgress, getDbProgress)
  if (!progress) {
    return null
  }
  return (
    <div className={`pico ${styles.root}`} role="status">
      <small>
        {progress.label} {progress.done.toLocaleString()} / {progress.total.toLocaleString()}
      </small>
      <progress value={progress.done} max={progress.total} />
    </div>
  )
}
