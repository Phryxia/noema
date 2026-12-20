import { UNIVERSAL_DOCUMENT_CREATED_AT_INDEX } from '../db/consts'
import { createRecentEntryReader } from '../recent/recent.service'
import type { RecentEntry, RecentSource } from '../recent/types'
import { resolveDocumentTitleMap } from './resolveDocumentTitleMap'

export const RecentDocumentSource: RecentSource = {
  indexName: UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
  toEntry: createRecentEntryReader('documentCreatedAt'),
  hydrate: replaceValuesWithTitles,
}

export async function replaceValuesWithTitles<TEntry extends RecentEntry>(
  entries: TEntry[],
): Promise<TEntry[]> {
  const titleMap = await resolveDocumentTitleMap(entries.map((entry) => entry.id))
  return entries.map((entry) => ({ ...entry, value: titleMap.get(entry.id) ?? '' }))
}
