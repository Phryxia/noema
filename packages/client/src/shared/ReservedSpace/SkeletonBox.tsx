import type { ReactElement } from 'react'
import styles from './SkeletonBox.module.css'

const BLANK = '\u00a0'

interface SkeletonBoxProps {
  width: string
}

export function SkeletonBox({ width }: SkeletonBoxProps): ReactElement {
  return (
    <span className={styles.root} style={{ width }}>
      {BLANK}
    </span>
  )
}
