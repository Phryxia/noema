import type { QueryClient } from '@tanstack/react-query'
import { QNA_SEARCH_QUERY_KEY, QNA_SEARCH_SPACE_KEY } from './consts'
import { loadQnaSearchSpace } from './qnaSearch.service'
import type { QnaSearchSpace } from './types'
import { PAGE_CACHE_MS } from '../../recent/consts'

export function fetchQnaSearchSpace(queryClient: QueryClient): Promise<QnaSearchSpace> {
  return queryClient.fetchQuery({
    queryKey: [QNA_SEARCH_QUERY_KEY, QNA_SEARCH_SPACE_KEY],
    queryFn: loadQnaSearchSpace,
    staleTime: PAGE_CACHE_MS,
    gcTime: PAGE_CACHE_MS,
  })
}
