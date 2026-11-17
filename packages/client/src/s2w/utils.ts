import type { QueryClient } from '@tanstack/react-query'
import { S2W_RELATIONS_QUERY_KEY } from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'

export function invalidateS2wQueries(queryClient: QueryClient): void {
  invalidateAcrossTabs(queryClient, S2W_RELATIONS_QUERY_KEY)
}
