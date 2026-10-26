import type { RecentEntry } from '../../recent/types'

export interface DocumentSearchEntry extends RecentEntry {
  snippet?: string
}
