import { useSyncExternalStore } from 'react'
import { getDbProgress, subscribeDbProgress } from './dbProgress'
import type { DbProgress } from './dbProgress'

export function useDbProgress(): DbProgress | null {
  return useSyncExternalStore(subscribeDbProgress, getDbProgress)
}
