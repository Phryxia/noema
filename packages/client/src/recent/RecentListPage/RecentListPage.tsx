import type { ComponentType, ReactElement, ReactNode } from 'react'
import { RecentListSection } from './RecentListSection'
import type { ListTableProps } from './RecentListSection'
import type { RecentFilter, RecentRange, RecentSource } from '../types'

interface RecentListPageProps<TEntry, TRow> {
  title: string
  source: RecentSource<TEntry, TRow>
  queryKeyPrefix: string
  Table: ComponentType<ListTableProps<TEntry>>
  createKeywordFilter?: (keyword: string) => RecentFilter<TRow>
  renderKeywordResults?: (keyword: string, range: RecentRange) => ReactNode
}

export function RecentListPage<TEntry, TRow>({
  title,
  source,
  queryKeyPrefix,
  Table,
  createKeywordFilter,
  renderKeywordResults,
}: RecentListPageProps<TEntry, TRow>): ReactElement {
  return (
    <article>
      <h2>{title}</h2>
      <RecentListSection
        source={source}
        queryKeyPrefix={queryKeyPrefix}
        Table={Table}
        createKeywordFilter={createKeywordFilter}
        renderKeywordResults={renderKeywordResults}
      />
    </article>
  )
}
