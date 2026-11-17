import type { QueryClient } from '@tanstack/react-query'
import { postInvalidationMessage } from './invalidationChannel'

const pendingQueryKeys = new Set<string>()

export function invalidateAcrossTabs(queryClient: QueryClient, queryKey: string): void {
  queryClient.invalidateQueries({ queryKey: [queryKey] })
  if (!pendingQueryKeys.size) {
    queueMicrotask(postPendingQueryKeys)
  }
  pendingQueryKeys.add(queryKey)
}

export function invalidateAllAcrossTabs(queryClient: QueryClient): void {
  queryClient.invalidateQueries()
  postInvalidationMessage({ type: 'all' })
}

function postPendingQueryKeys(): void {
  const queryKeys = Array.from(pendingQueryKeys)
  pendingQueryKeys.clear()
  postInvalidationMessage({ type: 'keys', queryKeys })
}
