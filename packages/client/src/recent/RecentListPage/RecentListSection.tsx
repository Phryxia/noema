import type { ComponentType, ReactElement, ReactNode } from 'react'
import { PageNavigator } from './PageNavigator'
import { RangeSearchForm } from './RangeSearchForm'
import type { RecentFilter, RecentRange, RecentSource } from '../types'
import { useRecentPages } from '../useRecentPages'

interface RecentListSectionProps<TEntry, TRow> {
  source: RecentSource<TEntry, TRow>
  queryKeyPrefix: string
  Table: ComponentType<{ entries: TEntry[] }>
  filter?: RecentFilter<TRow>
  extraSearch?: Record<string, string | undefined>
  renderKeywordResults?: (keyword: string, range: RecentRange) => ReactNode
}

export function RecentListSection<TEntry, TRow>({
  source,
  queryKeyPrefix,
  Table,
  filter,
  extraSearch,
  renderKeywordResults,
}: RecentListSectionProps<TEntry, TRow>): ReactElement {
  const {
    range,
    rangeKey,
    keyword,
    entries,
    isPending,
    error,
    currentPage,
    pagination,
    goToPage,
    search,
  } = useRecentPages({
    source,
    queryKeyPrefix,
    filter,
    extraSearch,
  })
  const formKeyword = renderKeywordResults ? (keyword ?? '') : undefined

  return (
    <>
      <RangeSearchForm
        key={`${rangeKey}|${formKeyword ?? ''}`}
        range={range}
        keyword={formKeyword}
        onSearch={search}
      />
      {renderKeywordResults && keyword ? (
        renderKeywordResults(keyword, range)
      ) : (
        <>
          <RecentContent isPending={isPending} error={error} entries={entries} Table={Table} />
          <PageNavigator
            currentPage={currentPage}
            pagination={pagination}
            onChange={goToPage}
          />
        </>
      )}
    </>
  )
}

interface RecentContentProps<TEntry> {
  isPending: boolean
  error: Error | null
  entries: TEntry[]
  Table: ComponentType<{ entries: TEntry[] }>
}

function RecentContent<TEntry>({
  isPending,
  error,
  entries,
  Table,
}: RecentContentProps<TEntry>): ReactElement {
  if (isPending) {
    return <p aria-busy="true" />
  }
  if (error) {
    return <p role="alert">목록을 불러오지 못했습니다. {error.message}</p>
  }
  if (!entries.length) {
    return <p>해당 범위에 아무것도 없습니다</p>
  }
  return <Table entries={entries} />
}
