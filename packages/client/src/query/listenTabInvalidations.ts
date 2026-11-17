import type { QueryClient } from '@tanstack/react-query'
import { toast } from '../toast/toast'
import { ChangedConcernLabels } from './ChangedConcern'
import type { ChangedConcern } from './ChangedConcern'
import { getInvalidationChannel } from './invalidationChannel'
import type { InvalidationMessage } from './invalidationChannel'

const pendingConcerns = new Set<ChangedConcern>()

export function listenTabInvalidations(queryClient: QueryClient): void {
  getInvalidationChannel().addEventListener(
    'message',
    (event: MessageEvent<InvalidationMessage>) => applyMessage(queryClient, event.data),
  )
  document.addEventListener('visibilitychange', toastPendingConcerns)
}

function applyMessage(queryClient: QueryClient, message: InvalidationMessage): void {
  switch (message.type) {
    case 'keys':
      message.queryKeys.forEach((queryKey) =>
        queryClient.invalidateQueries({ queryKey: [queryKey] }),
      )
      return
    case 'all':
      queryClient.invalidateQueries()
      return
    case 'concern':
      pendingConcerns.add(message.concern)
      toastPendingConcerns()
      return
  }
}

function toastPendingConcerns(): void {
  if (document.hidden || !pendingConcerns.size) {
    return
  }
  const labels = Array.from(pendingConcerns, (concern) => ChangedConcernLabels[concern])
  pendingConcerns.clear()
  toast(`다른 탭의 변경을 반영했습니다: ${labels.join(', ')}`, 'success')
}
