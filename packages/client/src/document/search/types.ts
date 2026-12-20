import type { RecentEntry } from '../../recent/types'
import type { ResolvedTitle } from '../types'

export interface DocumentTitleIndex {
  rows: RecentEntry[]
  titleMap: Map<string, ResolvedTitle>
}

export interface DocumentSearchEntry extends RecentEntry {
  snippet?: string
}
