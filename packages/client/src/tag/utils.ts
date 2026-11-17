import type { QueryClient } from '@tanstack/react-query'
import { TAG_RELATIONS_QUERY_KEY } from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'

export function invalidateTagQueries(queryClient: QueryClient): void {
  invalidateAcrossTabs(queryClient, TAG_RELATIONS_QUERY_KEY)
}
