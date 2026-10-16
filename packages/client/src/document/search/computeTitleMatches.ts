import { createKeywordMatcher } from './createKeywordMatcher'
import type { RecentEntry } from '../../recent/types'
import type { ResolvedTitle } from '../types'

export interface TitleMatches {
  exact: RecentEntry[]
  partial: RecentEntry[]
}

export function computeTitleMatches(
  rows: RecentEntry[],
  titleMap: Map<number, ResolvedTitle>,
  query: string,
): TitleMatches {
  const { checkIsExact, checkIsPartial } = createKeywordMatcher(query)
  const exact: RecentEntry[] = []
  const partial: RecentEntry[] = []
  for (const row of rows) {
    const title = titleMap.get(row.id)
    if (!title) {
      continue
    }
    const entry = { ...row, value: title }
    if (checkIsExact(title)) {
      exact.push(entry)
      continue
    }
    if (checkIsPartial(title)) {
      partial.push(entry)
    }
  }
  return { exact, partial }
}
