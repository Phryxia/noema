import type { QueryClient } from '@tanstack/react-query'
import { D2S_RELATIONS_QUERY_KEY } from './consts'
import { invalidateAcrossTabs } from '../query/invalidateAcrossTabs'

export function invalidateD2sQueries(queryClient: QueryClient): void {
  invalidateAcrossTabs(queryClient, D2S_RELATIONS_QUERY_KEY)
}
