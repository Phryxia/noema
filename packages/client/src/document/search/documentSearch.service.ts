import { computeTitleMatches } from './computeTitleMatches'
import type { TitleMatches } from './computeTitleMatches'
import { createKeywordMatcher } from './createKeywordMatcher'
import { getAllRecentRows } from '../../recent/recent.service'
import type { RecentEntry, RecentRange } from '../../recent/types'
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
): Promise<RecentEntry[]> {
  const { checkIsExact } = createKeywordMatcher(query)
  const rows = await getAllRecentRows(RecentDocumentSource, range)
  return replaceValuesWithTitles(rows.filter((row) => checkIsExact(row.value)))
}
