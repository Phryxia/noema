import type { TitleMatches } from './computeTitleMatches'
import type { RecentEntry } from '../../recent/types'

export function mergeSearchEntries(
  titleMatches: TitleMatches | undefined,
  valueMatches: RecentEntry[] | undefined,
): RecentEntry[] {
  const ordered = [
    ...(titleMatches?.exact ?? []),
    ...(valueMatches ?? []),
    ...(titleMatches?.partial ?? []),
  ]
  const seen = new Set<number>()
  return ordered.filter((entry) => {
    if (seen.has(entry.id)) {
      return false
    }
    seen.add(entry.id)
    return true
  })
}
