import { useEffect, useState } from 'react'
import { useIsFetching, useIsMutating } from '@tanstack/react-query'

const PENDING_DELAY = 500

export function usePendingLabel(): string | null {
  const isMutating = useIsMutating() > 0
  const isBusy = useIsFetching() > 0 || isMutating
  const [isDelayed, setIsDelayed] = useState(false)

  useEffect(() => {
    if (!isBusy) {
      return
    }
    const timer = setTimeout(() => setIsDelayed(true), PENDING_DELAY)
    return (): void => {
      clearTimeout(timer)
      setIsDelayed(false)
    }
  }, [isBusy])

  if (!isBusy || !isDelayed) {
    return null
  }
  return isMutating ? '처리하는 중' : '불러오는 중'
}
