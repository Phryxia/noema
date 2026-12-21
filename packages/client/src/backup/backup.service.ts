import { DB_NAME, DB_VERSION } from '../db/consts'
import { clearAndBackfillCountLogs } from '../db/countLog/backfill'
import { openNoemaDB } from '../db/openNoemaDB'
import { DbSteps, LegacyConversionSteps } from '../db/progress/consts'
import type { DbStep } from '../db/progress/consts'
import {
  beginDbJob,
  runWritesWithProgress,
  runChunksWithProgress,
  showDbStep,
  yieldToPaint,
} from '../db/progress/dbProgress'
import { awaitRequest, awaitTransaction } from '../db/utils'
import { checkHasLegacyRecords, convertLegacyDataIn } from '../uim/legacy/convertLegacyTx'
import { convertLegacySideStoresIn } from '../uim/legacy/convertSideStoresTx'
import { rewriteLegacyPathsIn } from '../uim/legacy/rewriteLegacyPathsTx'
import { backfillWordValuesIn } from '../uim/word/backfillWordValuesTx'
import { readBackupLegacyRecords } from './readBackupLegacyRecords'
import { decodeValue, encodeValue } from './serialize'
import type { BackupEntry, NoemaBackup, ParsedBackup } from './types'

export const IMPORT_TITLE = '백업을 가져오고 있습니다'

interface StoredEntry {
  storeName: string
  key: IDBValidKey
  value: unknown
}

export async function exportBackup(): Promise<NoemaBackup> {
  const db = await openNoemaDB()
  const storeNames = Array.from(db.objectStoreNames)
  const transaction = db.transaction(storeNames)
  const stores: Record<string, BackupEntry[]> = {}
  showDbStep(DbSteps.readStores)
  const entries: StoredEntry[] = []
  for (const storeName of storeNames) {
    stores[storeName] = []
    for (const entry of await readEntries(transaction.objectStore(storeName))) {
      entries.push(entry)
    }
  }
  await runChunksWithProgress(DbSteps.encodeBackup, entries, async (chunk) => {
    chunk.forEach(({ storeName, key, value }) => {
      stores[storeName].push({ key: encodeValue(key), value: encodeValue(value) })
    })
    await yieldToPaint()
  })
  return {
    dbName: DB_NAME,
    version: DB_VERSION,
    exportedAt: new Date().toISOString(),
    stores,
  }
}

export async function importBackup({
  backup,
  isCountLogStale,
  isWordValueMissing,
}: ParsedBackup): Promise<void> {
  const legacyRecords = readBackupLegacyRecords(backup.stores)
  beginDbJob(
    IMPORT_TITLE,
    listImportSteps(checkHasLegacyRecords(legacyRecords), isWordValueMissing, isCountLogStale),
  )
  const db = await openNoemaDB()
  const storeNames = Array.from(db.objectStoreNames)
  const transaction = db.transaction(storeNames, 'readwrite')
  const writes: (() => IDBRequest)[] = []
  const clears: Promise<undefined>[] = []
  showDbStep(DbSteps.clearStores)
  storeNames.forEach((storeName) => {
    const store = transaction.objectStore(storeName)
    clears.push(awaitRequest(store.clear()))
    backup.stores[storeName]?.forEach((entry) => writes.push(() => writeEntry(store, entry)))
  })
  const completion = awaitTransaction(transaction)
  await Promise.all(clears)
  await runWritesWithProgress(DbSteps.writeBackup, writes)
  await convertLegacyDataIn(transaction, legacyRecords)
  await convertLegacySideStoresIn(transaction)
  await rewriteLegacyPathsIn(transaction)
  if (isWordValueMissing) {
    await backfillWordValuesIn(transaction)
  }
  if (isCountLogStale) {
    await clearAndBackfillCountLogs(transaction)
  }
  showDbStep(DbSteps.commit)
  await completion
}

function listImportSteps(
  hasLegacyRecords: boolean,
  isWordValueMissing: boolean,
  isCountLogStale: boolean,
): DbStep[] {
  return [
    DbSteps.readBackupFile,
    DbSteps.clearStores,
    DbSteps.writeBackup,
    ...(hasLegacyRecords ? LegacyConversionSteps : []),
    DbSteps.moveSideStores,
    DbSteps.rewriteLinks,
    ...(isWordValueMissing ? [DbSteps.fillWordValues] : []),
    ...(isCountLogStale ? [DbSteps.countStatistics] : []),
    DbSteps.commit,
  ]
}

async function readEntries(store: IDBObjectStore): Promise<StoredEntry[]> {
  const keys = await awaitRequest<IDBValidKey[]>(store.getAllKeys())
  const values = await awaitRequest<unknown[]>(store.getAll())
  return keys.map((key, index) => ({
    storeName: store.name,
    key,
    value: values[index],
  }))
}

function writeEntry(store: IDBObjectStore, entry: BackupEntry): IDBRequest {
  const value = decodeValue(entry.value)
  if (!store.keyPath) {
    return store.put(value, decodeValue(entry.key) as IDBValidKey)
  }
  return store.put(value)
}
