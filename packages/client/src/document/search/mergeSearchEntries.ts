import type { TitleMatches } from './computeTitleMatches'
import type { DocumentSearchEntry } from './types'

export function mergeSearchEntries(
  titleMatches: TitleMatches | undefined,
  valueMatches: DocumentSearchEntry[] | undefined,
): DocumentSearchEntry[] {
  const ordered: DocumentSearchEntry[] = [
    ...(titleMatches?.exact ?? []),
    ...(valueMatches ?? []),
    ...(titleMatches?.partial ?? []),
  ]
  const merged = new Map<number, DocumentSearchEntry>()
  for (const entry of ordered) {
    const kept = merged.get(entry.id)
    if (!kept) {
      merged.set(entry.id, entry)
      continue
    }
    if (!kept.snippet && entry.snippet) {
      merged.set(entry.id, { ...kept, snippet: entry.snippet })
    }
  }
  return Array.from(merged.values())
}
