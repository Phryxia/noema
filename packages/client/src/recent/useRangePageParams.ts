import { useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { parseKeywordParams, parseRangePageParams } from './parseRangePageParams'
import type { RecentRange } from './types'
import { createRangeKey, toInclusiveMinuteEnd } from './utils'

interface RangePageNavigation {
  range: RecentRange
  rangeKey: string
  keyword?: string
  currentPage: number
  goToPage: (page: number) => void
  search: (range: RecentRange, keyword?: string) => void
}

export function useRangePageParams(
  extraSearch?: Record<string, string | undefined>,
): RangePageNavigation {
  const rawSearch = useSearch({ strict: false })
  const { from, to, page } = parseRangePageParams(rawSearch)
  const { q } = parseKeywordParams(rawSearch)
  const navigate = useNavigate()
  const [defaultUntil] = useState(() => toInclusiveMinuteEnd(new Date()))

  const since = from === undefined ? undefined : new Date(from)
  const until = to === undefined ? defaultUntil : new Date(to)
  const range: RecentRange = { since, until }

  function goToPage(nextPage: number): void {
    navigate({
      to: '.',
      search: (previous) => ({ ...previous, page: nextPage > 1 ? nextPage : undefined }),
    })
  }

  function search(nextRange: RecentRange, keyword?: string): void {
    navigate({
      to: '.',
      search: (previous) => {
        const next = {
          ...previous,
          from: nextRange.since?.getTime(),
          to: nextRange.until.getTime(),
          page: undefined,
          ...extraSearch,
        }
        if (keyword === undefined) {
          return next
        }
        return { ...next, q: keyword || undefined }
      },
    })
  }

  return {
    range,
    rangeKey: createRangeKey(range),
    keyword: q,
    currentPage: page ?? 1,
    goToPage,
    search,
  }
}
