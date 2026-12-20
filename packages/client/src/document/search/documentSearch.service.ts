import { computeTitleMatches } from './computeTitleMatches'
import type { TitleMatches } from './computeTitleMatches'
import { createContentSnippet } from './createContentSnippet'
import type { DocumentSearchEntry, DocumentTitleIndex } from './types'
import { getAllRecentRows } from '../../recent/recent.service'
import type { RecentRange } from '../../recent/types'
import { RecentDocumentSource } from '../RecentDocumentSource'
import { resolveDocumentTitleMap } from '../resolveDocumentTitleMap'
import type { ResolvedTitle } from '../types'

export async function loadDocumentTitleIndex(range: RecentRange): Promise<DocumentTitleIndex> {
  const rows = await getAllRecentRows(RecentDocumentSource, range)
  const titleMap = await resolveDocumentTitleMap(rows.map((row) => row.id))
  return { rows: rows.map((row) => ({ ...row, value: '' })), titleMap }
}

export function searchDocumentTitles(
  { rows, titleMap }: DocumentTitleIndex,
  query: string,
): TitleMatches {
  return computeTitleMatches(rows, titleMap, query)
}

export async function searchDocumentValues(
  range: RecentRange,
  query: string,
  titleMap: Map<string, ResolvedTitle>,
): Promise<DocumentSearchEntry[]> {
  const rows = await getAllRecentRows(RecentDocumentSource, range)
  return rows.flatMap((row): DocumentSearchEntry[] => {
    const snippet = createContentSnippet(row.value, query)
    if (snippet === null) {
      return []
    }
    return [{ ...row, value: titleMap.get(row.id) ?? '', snippet }]
  })
}
