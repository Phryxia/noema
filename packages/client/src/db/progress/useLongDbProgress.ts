import { useEffect, useState, useSyncExternalStore } from 'react'
import { getDbProgress, subscribeDbProgress } from './dbProgress'
import type { DbProgress } from './dbProgress'

const LONG_WORK_DELAY = 4000

export function useLongDbProgress(): DbProgress | null {
  const progress = useSyncExternalStore(subscribeDbProgress, getDbProgress)
  const isWorking = progress !== null
  const [isLong, setIsLong] = useState(false)

  useEffect(() => {
    if (!isWorking) {
      return
    }
    const timer = setTimeout(() => setIsLong(true), LONG_WORK_DELAY)
    return (): void => {
      clearTimeout(timer)
      setIsLong(false)
    }
  }, [isWorking])

  return isLong ? progress : null
}
