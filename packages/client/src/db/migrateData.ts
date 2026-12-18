import {
  DOCUMENT_TITLE_VERSION,
  RECENT_TITLE_SENTENCES_VERSION,
  RETIRED_RELATION_REMOVAL_VERSION,
} from './consts'
import { clearAndBackfillCountLogs } from './countLog/backfill'
import { mergeTitlesIntoRecentSentences } from './documentTitle/mergeTitlesIntoRecentSentences'
import { migrateDocumentTitles } from './documentTitle/migrateDocumentTitles'
import { migrateRetiredRelations } from './retiredRelation/migrateRetiredRelations'

export async function migrateData(
  transaction: IDBTransaction,
  oldVersion: number,
): Promise<void> {
  if (oldVersion >= RETIRED_RELATION_REMOVAL_VERSION) {
    return
  }
  if (oldVersion < DOCUMENT_TITLE_VERSION) {
    await migrateDocumentTitles(transaction)
  } else if (oldVersion < RECENT_TITLE_SENTENCES_VERSION) {
    await mergeTitlesIntoRecentSentences(transaction)
  }
  await migrateRetiredRelations(transaction)
  await clearAndBackfillCountLogs(transaction)
}
