import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { computePagination } from './computePagination'
import { PAGE_CACHE_MS } from './consts'
import type { Pagination } from './computePagination'
import { createPageQueryKey, ensureRecentPage } from './ensureRecentPage'
import type { RecentFilter, RecentRange, RecentSource } from './types'
import { useExploredRange } from './useExploredRange'
import { useRangePageParams } from './useRangePageParams'

interface UseRecentPagesParams<TEntry, TRow> {
  source: RecentSource<TEntry, TRow>
  queryKeyPrefix: string
  filter?: RecentFilter<TRow>
  createKeywordFilter?: (keyword: string) => RecentFilter<TRow>
  extraSearch?: Record<string, string | undefined>
}

interface RecentPages<TEntry> {
  range: RecentRange
  rangeKey: string
  keyword?: string
  entries: TEntry[]
  isPending: boolean
  error: Error | null
  currentPage: number
  pagination: Pagination
  goToPage: (page: number) => void
  search: (range: RecentRange, keyword?: string) => void
}

export function useRecentPages<TEntry, TRow>({
  source,
  queryKeyPrefix,
  filter: baseFilter,
  createKeywordFilter,
  extraSearch,
}: UseRecentPagesParams<TEntry, TRow>): RecentPages<TEntry> {
  const queryClient = useQueryClient()
  const { range, rangeKey, keyword, currentPage, goToPage, search } =
    useRangePageParams(extraSearch)
  const filter = resolveFilter(baseFilter, createKeywordFilter, keyword)
  const { exploredFrom, exploredTo, isEndReached, reportEnd } = useExploredRange(
    `${rangeKey}|${filter?.key ?? ''}`,
    currentPage,
  )

  const { data, isPending, error } = useQuery({
    queryKey: createPageQueryKey(queryKeyPrefix, range, currentPage, filter?.key),
    queryFn: () =>
      ensureRecentPage({ queryClient, source, queryKeyPrefix, range, filter }, currentPage),
    staleTime: PAGE_CACHE_MS,
    gcTime: PAGE_CACHE_MS,
    retry: false,
  })

  useEffect(() => {
    if (data && !data.nextCursor) {
      reportEnd()
    }
  }, [data])

  return {
    range,
    rangeKey,
    keyword,
    entries: data?.entries ?? [],
    isPending,
    error,
    currentPage,
    pagination: computePagination({ currentPage, exploredFrom, exploredTo, isEndReached }),
    goToPage,
    search,
  }
}

function resolveFilter<TRow>(
  baseFilter: RecentFilter<TRow> | undefined,
  createKeywordFilter: ((keyword: string) => RecentFilter<TRow>) | undefined,
  keyword: string | undefined,
): RecentFilter<TRow> | undefined {
  if (!keyword || !createKeywordFilter) {
    return baseFilter
  }
  return createKeywordFilter(keyword)
}
