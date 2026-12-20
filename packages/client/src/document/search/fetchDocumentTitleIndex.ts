import type { QueryClient } from '@tanstack/react-query'
import { loadDocumentTitleIndex } from './documentSearch.service'
import type { DocumentTitleIndex } from './types'
import { PAGE_CACHE_MS } from '../../recent/consts'
import type { RecentRange } from '../../recent/types'
import { createRangeKey } from '../../recent/utils'
import { DOCUMENT_SEARCH_INDEX_KEY, DOCUMENT_SEARCH_QUERY_KEY } from '../consts'

export function fetchDocumentTitleIndex(
  queryClient: QueryClient,
  range: RecentRange,
): Promise<DocumentTitleIndex> {
  return queryClient.fetchQuery({
    queryKey: [DOCUMENT_SEARCH_QUERY_KEY, DOCUMENT_SEARCH_INDEX_KEY, createRangeKey(range)],
    queryFn: () => loadDocumentTitleIndex(range),
    staleTime: PAGE_CACHE_MS,
    gcTime: PAGE_CACHE_MS,
  })
}
