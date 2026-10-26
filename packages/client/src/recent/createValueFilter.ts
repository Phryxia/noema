import type { RecentEntry, RecentFilter } from './types'

export function createValueFilter(keyword: string): RecentFilter<RecentEntry> {
  return { key: keyword, accept: (row) => row.value.includes(keyword) }
}
