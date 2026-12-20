export interface RecentSource<TEntry = RecentEntry, TRow = TEntry> {
  indexName: string
  toEntry: (id: string, stored: unknown) => TRow
  hydrate?: (rows: TRow[]) => Promise<TEntry[]>
}

export interface RecentEntry {
  id: string
  value: string
  createdAt: Date
  source?: string
}

export interface RecentCursor {
  createdAt: string
  id: string
}

export type RecentStart =
  { kind: 'offset'; offset: number } | { kind: 'cursor'; cursor: RecentCursor }

export interface RecentPage<TEntry = RecentEntry> {
  entries: TEntry[]
  nextCursor: RecentCursor | null
}

export interface RecentRange {
  since?: Date
  until: Date
}

export interface RecentFilter<TRow> {
  key: string
  accept: (row: TRow) => boolean
}
