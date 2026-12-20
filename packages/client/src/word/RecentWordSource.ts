import { UNIVERSAL_WORD_CREATED_AT_INDEX } from '../db/consts'
import { createRecentEntryReader } from '../recent/recent.service'
import type { RecentEntry, RecentSource } from '../recent/types'
import { getWordValues } from './getWordValues'

export const RecentWordSource: RecentSource = {
  indexName: UNIVERSAL_WORD_CREATED_AT_INDEX,
  toEntry: createRecentEntryReader('wordCreatedAt'),
  hydrate: restoreEntryValues,
}

async function restoreEntryValues(entries: RecentEntry[]): Promise<RecentEntry[]> {
  const values = await getWordValues(entries.map((entry) => entry.id))
  return entries.map((entry, index) => ({
    id: entry.id,
    value: values[index],
    createdAt: entry.createdAt,
  }))
}
