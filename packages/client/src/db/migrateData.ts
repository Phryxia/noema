import {
  DOCUMENT_TITLE_VERSION,
  LEGACY_PATH_REWRITE_VERSION,
  LEGACY_STORE_REMOVAL_VERSION,
  RECENT_TITLE_SENTENCES_VERSION,
  RETIRED_RELATION_REMOVAL_VERSION,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_FLIP_VERSION,
  WORD_VALUE_VERSION,
} from './consts'
import { awaitRequest } from './utils'
import { clearAndBackfillCountLogs } from './countLog/backfill'
import { DbSteps, LegacyConversionSteps } from './progress/consts'
import type { DbStep } from './progress/consts'
import { beginDbJob, clearDbProgressAfter, showDbStep } from './progress/dbProgress'
import { mergeTitlesIntoRecentSentences } from './documentTitle/mergeTitlesIntoRecentSentences'
import { migrateDocumentTitles } from './documentTitle/migrateDocumentTitles'
import { removeLegacyStoresIn } from './removeLegacyStoresIn'
import { migrateRetiredRelations } from './retiredRelation/migrateRetiredRelations'
import { convertLegacyDataIn, loadLegacyRecordsIn } from '../uim/legacy/convertLegacyTx'
import { convertLegacySideStoresIn } from '../uim/legacy/convertSideStoresTx'
import { rewriteLegacyPathsIn } from '../uim/legacy/rewriteLegacyPathsTx'
import { backfillWordValuesIn } from '../uim/word/backfillWordValuesTx'

const UPGRADE_TITLE = '데이터를 새 버전에 맞추고 있습니다'

export async function migrateData(
  transaction: IDBTransaction,
  oldVersion: number,
): Promise<void> {
  clearDbProgressAfter(transaction)
  if (oldVersion > 0) {
    beginDbJob(UPGRADE_TITLE, listUpgradeSteps(oldVersion))
  }
  await awaitRequest(transaction.objectStore(UNIVERSAL_ENTITIES_STORE).getKey(''))
  if (oldVersion < UNIVERSAL_FLIP_VERSION) {
    await convertToUniversal(transaction, oldVersion)
  }
  if (oldVersion < LEGACY_PATH_REWRITE_VERSION) {
    await rewriteLegacyPathsIn(transaction)
  }
  if (oldVersion < WORD_VALUE_VERSION) {
    await backfillWordValuesIn(transaction)
  }
  if (oldVersion < LEGACY_STORE_REMOVAL_VERSION) {
    removeLegacyStoresIn(transaction)
  }
  showDbStep(DbSteps.commit)
}

function listUpgradeSteps(oldVersion: number): DbStep[] {
  const steps: DbStep[] = [DbSteps.prepareUpgrade]
  if (oldVersion < UNIVERSAL_FLIP_VERSION) {
    steps.push(...LegacyConversionSteps, DbSteps.moveSideStores, DbSteps.countStatistics)
  }
  if (oldVersion < LEGACY_PATH_REWRITE_VERSION) {
    steps.push(DbSteps.rewriteLinks)
  }
  if (oldVersion < WORD_VALUE_VERSION) {
    steps.push(DbSteps.fillWordValues)
  }
  return [...steps, DbSteps.commit]
}

async function convertToUniversal(
  transaction: IDBTransaction,
  oldVersion: number,
): Promise<void> {
  if (oldVersion < RETIRED_RELATION_REMOVAL_VERSION) {
    await migrateLegacyStores(transaction, oldVersion)
  }
  await convertLegacyDataIn(transaction, await loadLegacyRecordsIn(transaction))
  await convertLegacySideStoresIn(transaction)
  await clearAndBackfillCountLogs(transaction)
}

async function migrateLegacyStores(
  transaction: IDBTransaction,
  oldVersion: number,
): Promise<void> {
  if (oldVersion < DOCUMENT_TITLE_VERSION) {
    await migrateDocumentTitles(transaction)
  } else if (oldVersion < RECENT_TITLE_SENTENCES_VERSION) {
    await mergeTitlesIntoRecentSentences(transaction)
  }
  await migrateRetiredRelations(transaction)
}
