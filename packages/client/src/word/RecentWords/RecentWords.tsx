import type { ReactElement } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { RECENT_WORDS_QUERY_KEY } from '../consts'
import { getRecentWords } from '../word.service'
import { ReservedSpace } from '../../shared/ReservedSpace/ReservedSpace'
import { SkeletonBox } from '../../shared/ReservedSpace/SkeletonBox'
import { RecentWordQueue } from '../../uim/recent/consts'
import classnames from 'classnames/bind'
import styles from './RecentWords.module.css'

const cx = classnames.bind(styles)

const WORD_SKELETON_WIDTH = '3em'

export function RecentWords(): ReactElement {
  const { data: recentWords, isPending } = useQuery({
    queryKey: [RECENT_WORDS_QUERY_KEY],
    queryFn: getRecentWords,
  })

  return (
    <section className={cx('root')}>
      <h2>
        <Link to="/recent/words">최근에 추가된 단어</Link>
      </h2>
      <ReservedSpace isPending={isPending} skeleton={<RecentWordsSkeleton />}>
        <ul className={cx('list')}>
          {recentWords?.map((word) => (
            <li key={word.nodeId}>
              <Link to="/word/$wordId" params={{ wordId: word.nodeId }}>
                {word.value}
              </Link>
            </li>
          ))}
        </ul>
      </ReservedSpace>
    </section>
  )
}

function RecentWordsSkeleton(): ReactElement {
  return (
    <ul className={cx('list')}>
      {Array.from({ length: RecentWordQueue.size }, (_, index) => (
        <li key={index}>
          <SkeletonBox width={WORD_SKELETON_WIDTH} />
        </li>
      ))}
    </ul>
  )
}
