import type { ComponentType, ReactElement, ReactNode } from 'react'
import { RecentListSection } from './RecentListSection'
import type { RecentRange, RecentSource } from '../types'

interface RecentListPageProps<TEntry, TRow> {
  title: string
  source: RecentSource<TEntry, TRow>
  queryKeyPrefix: string
  Table: ComponentType<{ entries: TEntry[] }>
  renderKeywordResults?: (keyword: string, range: RecentRange) => ReactNode
}

export function RecentListPage<TEntry, TRow>({
  title,
  source,
  queryKeyPrefix,
  Table,
  renderKeywordResults,
}: RecentListPageProps<TEntry, TRow>): ReactElement {
  return (
    <article>
      <h2>{title}</h2>
      <RecentListSection
        source={source}
        queryKeyPrefix={queryKeyPrefix}
        Table={Table}
        renderKeywordResults={renderKeywordResults}
      />
    </article>
  )
}
