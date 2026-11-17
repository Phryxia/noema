import type { QueryClient } from '@tanstack/react-query'
import {
  DOCUMENT_QUERY_KEY,
  DOCUMENT_SEARCH_QUERY_KEY,
  RECENT_DOCUMENTS_QUERY_KEY,
} from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'
import { RECENT_DOCUMENT_PAGES_QUERY_KEY } from '../recent/consts'
import { invalidateStatisticQueries } from '../statistic/utils'

export function invalidateDocumentQueries(queryClient: QueryClient): void {
  invalidateStatisticQueries(queryClient)
  invalidateAcrossTabs(queryClient, DOCUMENT_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_DOCUMENTS_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_DOCUMENT_PAGES_QUERY_KEY)
  invalidateAcrossTabs(queryClient, DOCUMENT_SEARCH_QUERY_KEY)
}
