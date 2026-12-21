import type { ReactElement } from 'react'
import { useLocation } from '@tanstack/react-router'
import { DbProgressView } from '../DbProgressView/DbProgressView'
import { useDbProgress } from '../useDbProgress'
import styles from './DbProgressBar.module.css'

const BACKUP_PATH = '/settings'

export function DbProgressBar(): ReactElement | null {
  const progress = useDbProgress()
  const isBackupPage = useLocation().pathname.startsWith(BACKUP_PATH)
  if (!progress || isBackupPage) {
    return null
  }
  return (
    <div className={`pico ${styles.root}`}>
      <DbProgressView progress={progress} />
    </div>
  )
}
