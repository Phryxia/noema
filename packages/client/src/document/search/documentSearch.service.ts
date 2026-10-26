import { computeTitleMatches } from './computeTitleMatches'
import type { TitleMatches } from './computeTitleMatches'
import { createContentSnippet } from './createContentSnippet'
import type { DocumentSearchEntry } from './types'
import { getAllRecentRows } from '../../recent/recent.service'
import type { RecentRange } from '../../recent/types'
import { RecentDocumentSource, replaceValuesWithTitles } from '../RecentDocumentSource'
import { resolveDocumentTitleMap } from '../resolveDocumentTitleMap'

export async function searchDocumentTitles(
  range: RecentRange,
  query: string,
): Promise<TitleMatches> {
  const rows = await getAllRecentRows(RecentDocumentSource, range)
  const titleMap = await resolveDocumentTitleMap(rows.map((row) => row.id))
  return computeTitleMatches(rows, titleMap, query)
}

export async function searchDocumentValues(
  range: RecentRange,
  query: string,
): Promise<DocumentSearchEntry[]> {
  const rows = await getAllRecentRows(RecentDocumentSource, range)
  const matched = rows.flatMap((row): DocumentSearchEntry[] => {
    const snippet = createContentSnippet(row.value, query)
    if (snippet === null) {
      return []
    }
    return [{ ...row, snippet }]
  })
  return replaceValuesWithTitles(matched)
}
