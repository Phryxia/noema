import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { searchDocumentTitles, searchDocumentValues } from './documentSearch.service'
import { mergeSearchEntries } from './mergeSearchEntries'
import type { DocumentSearchEntry } from './types'
import { PAGE_CACHE_MS } from '../../recent/consts'
import type { RecentRange } from '../../recent/types'
import { createRangeKey } from '../../recent/utils'
import type { PagedState } from '../../shared/PagedSection'
import { DOCUMENT_SEARCH_QUERY_KEY } from '../consts'

export function useDocumentSearch(
  query: string,
  range: RecentRange,
): PagedState<DocumentSearchEntry> {
  const titles = useDocumentSearchQuery('title', range, query, searchDocumentTitles)
  const values = useDocumentSearchQuery('value', range, query, searchDocumentValues)
  const entries = useMemo(
    () => mergeSearchEntries(titles.data, values.data),
    [titles.data, values.data],
  )
  const isSettled = !titles.isPending && !values.isPending
  return {
    entries,
    isPending: !isSettled && !entries.length,
    error: titles.error ?? values.error,
  }
}

interface SearchQueryState<TData> {
  data: TData | undefined
  isPending: boolean
  error: Error | null
}

function useDocumentSearchQuery<TData>(
  kind: 'title' | 'value',
  range: RecentRange,
  query: string,
  search: (range: RecentRange, query: string) => Promise<TData>,
): SearchQueryState<TData> {
  return useQuery({
    queryKey: [DOCUMENT_SEARCH_QUERY_KEY, kind, createRangeKey(range), query],
    queryFn: () => search(range, query),
    staleTime: PAGE_CACHE_MS,
    gcTime: PAGE_CACHE_MS,
    retry: false,
  })
}
