import type { ReactElement } from 'react'
import classnames from 'classnames/bind'
import { RECENT_PAGE_SIZE } from '../consts'
import { SkeletonBox } from '../../shared/ReservedSpace/SkeletonBox'
import styles from './RecentTable.module.css'

const cx = classnames.bind(styles)

const RowIndices = Array.from({ length: RECENT_PAGE_SIZE }, (_, index) => index)

export function RecentTableSkeleton(): ReactElement {
  return (
    <table className={cx('root')}>
      <thead>
        <tr>
          <th>
            <SkeletonBox width="4em" />
          </th>
        </tr>
      </thead>
      <tbody>
        {RowIndices.map((index) => (
          <tr key={index}>
            <td>
              <SkeletonBox width="100%" />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
