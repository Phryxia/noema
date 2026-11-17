import type { QueryClient } from '@tanstack/react-query'
import { BI_RELATION_QUERY_KEY } from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'
import { invalidateRelationQueries } from '../relation/utils'

export function invalidateBiRelationQueries(queryClient: QueryClient): void {
  invalidateAcrossTabs(queryClient, BI_RELATION_QUERY_KEY)
  invalidateRelationQueries(queryClient)
}
