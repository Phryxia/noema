import type { QueryClient } from '@tanstack/react-query'
import { RECENT_SENTENCES_QUERY_KEY, SENTENCE_QUERY_KEY } from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'
import { RECENT_SENTENCE_PAGES_QUERY_KEY } from '../recent/consts'
import { invalidateStatisticQueries } from '../statistic/utils'

export function invalidateSentenceQueries(queryClient: QueryClient): void {
  invalidateStatisticQueries(queryClient)
  invalidateAcrossTabs(queryClient, SENTENCE_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_SENTENCES_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_SENTENCE_PAGES_QUERY_KEY)
}
