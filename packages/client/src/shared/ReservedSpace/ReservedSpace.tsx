import type { ReactElement, ReactNode } from 'react'
import classnames from 'classnames/bind'
import styles from './ReservedSpace.module.css'

const cx = classnames.bind(styles)

interface ReservedSpaceProps {
  isPending: boolean
  skeleton: ReactNode
  children: ReactNode
}

export function ReservedSpace({
  isPending,
  skeleton,
  children,
}: ReservedSpaceProps): ReactElement {
  return (
    <div className={cx('root')}>
      <div className={cx('skeleton', { hidden: !isPending })} aria-hidden="true">
        {skeleton}
      </div>
      <div>{!isPending && children}</div>
    </div>
  )
}
