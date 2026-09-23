import type { QueryClient } from '@tanstack/react-query'
import { BI_RELATION_QUERY_KEY } from './consts'
import { invalidateRelationQueries } from '../relation/utils'

export function invalidateBiRelationQueries(queryClient: QueryClient): void {
  queryClient.invalidateQueries({ queryKey: [BI_RELATION_QUERY_KEY] })
  invalidateRelationQueries(queryClient)
}
