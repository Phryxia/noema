import type { ReactElement, ReactNode } from 'react'
import classnames from 'classnames/bind'
import { ReservedSpace } from '../../shared/ReservedSpace/ReservedSpace'
import { SkeletonBox } from '../../shared/ReservedSpace/SkeletonBox'
import styles from './RecentLines.module.css'

const cx = classnames.bind(styles)

interface RecentLinesProps {
  title: ReactNode
  maxCount: number
  isPending: boolean
  children: ReactNode
}

export function RecentLines({
  title,
  maxCount,
  isPending,
  children,
}: RecentLinesProps): ReactElement {
  const skeleton = Array.from({ length: maxCount }, (_, index) => (
    <li key={index}>
      <SkeletonBox width="100%" />
    </li>
  ))

  return (
    <section className={cx('root')}>
      <h2>{title}</h2>
      <ReservedSpace
        isPending={isPending}
        skeleton={<ul className={cx('list')}>{skeleton}</ul>}
      >
        <ul className={cx('list')}>{children}</ul>
      </ReservedSpace>
    </section>
  )
}
