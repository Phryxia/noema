import type { ComponentType, ReactElement, ReactNode } from 'react'
import { PageNavigator } from './PageNavigator'
import { RangeSearchForm } from './RangeSearchForm'
import styles from './RecentListSection.module.css'
import { RecentTableSkeleton } from './RecentTableSkeleton'
import type { RecentFilter, RecentRange, RecentSource } from '../types'
import { useRecentPages } from '../useRecentPages'
import { ReservedSpace } from '../../shared/ReservedSpace/ReservedSpace'

export interface ListTableProps<TEntry> {
  entries: TEntry[]
  keyword?: string
}

interface RecentListSectionProps<TEntry, TRow> {
  source: RecentSource<TEntry, TRow>
  queryKeyPrefix: string
  Table: ComponentType<ListTableProps<TEntry>>
  filter?: RecentFilter<TRow>
  createKeywordFilter?: (keyword: string) => RecentFilter<TRow>
  extraSearch?: Record<string, string | undefined>
  renderKeywordResults?: (keyword: string, range: RecentRange) => ReactNode
}

export function RecentListSection<TEntry, TRow>({
  source,
  queryKeyPrefix,
  Table,
  filter,
  createKeywordFilter,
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
    createKeywordFilter,
    extraSearch,
  })
  const hasKeywordField = !!renderKeywordResults || !!createKeywordFilter
  const formKeyword = hasKeywordField ? (keyword ?? '') : undefined
  const tableKeyword = createKeywordFilter ? keyword : undefined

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
          <div className={styles.content}>
            <ReservedSpace isPending={isPending} skeleton={<RecentTableSkeleton />}>
              <RecentContent
                error={error}
                entries={entries}
                keyword={tableKeyword}
                Table={Table}
              />
            </ReservedSpace>
          </div>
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
  error: Error | null
  entries: TEntry[]
  keyword?: string
  Table: ComponentType<ListTableProps<TEntry>>
}

function RecentContent<TEntry>({
  error,
  entries,
  keyword,
  Table,
}: RecentContentProps<TEntry>): ReactElement {
  if (error) {
    return <p role="alert">목록을 불러오지 못했습니다. {error.message}</p>
  }
  if (!entries.length) {
    return <p>{keyword ? '일치하는 내용이 없습니다.' : '해당 범위에 아무것도 없습니다'}</p>
  }
  return <Table entries={entries} keyword={keyword} />
}
