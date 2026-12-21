import type { ReactElement } from 'react'
import type { DbProgress } from '../dbProgress'
import styles from './DbProgressView.module.css'

interface DbProgressViewProps {
  progress: DbProgress
}

export function DbProgressView({ progress }: DbProgressViewProps): ReactElement {
  const { title, steps, step, done, total } = progress
  const order = steps.indexOf(step) + 1

  return (
    <div className={styles.root} role="status">
      <div className={styles.caption}>
        <strong>{title}</strong>
        <small>
          {order > 0 && steps.length > 1 && `${order} / ${steps.length} 단계, `}
          {step}
          {total > 0 && ` ${done.toLocaleString()} / ${total.toLocaleString()}`}
        </small>
      </div>
      {total > 0 ? <progress value={done} max={total} /> : <progress />}
    </div>
  )
}
