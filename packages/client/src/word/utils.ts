import type { QueryClient } from '@tanstack/react-query'
import {
  RECENT_WORDS_QUERY_KEY,
  WORD_COUNT_QUERY_KEY,
  WORD_NODE_ID_QUERY_KEY,
  WORD_NODE_QUERY_KEY,
  WORD_RELATIONS_QUERY_KEY,
  WORD_SUGGESTION_QUERY_KEY,
} from './consts'
import { BI_RELATION_QUERY_KEY } from '../biRelation/consts'
import { invalidateStatisticQueries } from '../statistic/utils'
import { QNA_SEARCH_QUERY_KEY } from '../qna/search/consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'
import { RECENT_WORD_PAGES_QUERY_KEY } from '../recent/consts'
import { RELATION_PAGES_QUERY_KEY } from '../relations/consts'
import { invalidateS2wQueries } from '../s2w/utils'
import { invalidateTagQueries } from '../tag/utils'

export function invalidateWordQueries(queryClient: QueryClient): void {
  invalidateStatisticQueries(queryClient)
  invalidateAcrossTabs(queryClient, WORD_SUGGESTION_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_WORDS_QUERY_KEY)
  invalidateAcrossTabs(queryClient, RECENT_WORD_PAGES_QUERY_KEY)
  invalidateAcrossTabs(queryClient, WORD_NODE_ID_QUERY_KEY)
  invalidateAcrossTabs(queryClient, WORD_NODE_QUERY_KEY)
  invalidateAcrossTabs(queryClient, WORD_COUNT_QUERY_KEY)
}

export function invalidateWordAndQnaQueries(queryClient: QueryClient): void {
  invalidateWordQueries(queryClient)
  invalidateAcrossTabs(queryClient, RELATION_PAGES_QUERY_KEY)
  invalidateAcrossTabs(queryClient, QNA_SEARCH_QUERY_KEY)
  invalidateAcrossTabs(queryClient, WORD_RELATIONS_QUERY_KEY)
  invalidateAcrossTabs(queryClient, BI_RELATION_QUERY_KEY)
  invalidateS2wQueries(queryClient)
  invalidateTagQueries(queryClient)
}
