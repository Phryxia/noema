import { DB_NAME, DB_VERSION } from '../db/consts'
import { clearAndBackfillCountLogs } from '../db/countLog/backfill'
import { openNoemaDB } from '../db/openNoemaDB'
import {
  clearDbProgress,
  runWritesWithProgress,
  runChunksWithProgress,
  showDbStep,
  yieldToPaint,
} from '../db/progress/dbProgress'
import { awaitRequest, awaitTransaction } from '../db/utils'
import { convertLegacyDataIn } from '../uim/legacy/convertLegacyTx'
import { convertLegacySideStoresIn } from '../uim/legacy/convertSideStoresTx'
import { rewriteLegacyPathsIn } from '../uim/legacy/rewriteLegacyPathsTx'
import { backfillWordValuesIn } from '../uim/word/backfillWordValuesTx'
import { readBackupLegacyRecords } from './readBackupLegacyRecords'
import { decodeValue, encodeValue } from './serialize'
import type { BackupEntry, NoemaBackup, ParsedBackup } from './types'

const IMPORT_PROGRESS_LABEL = '백업을 쓰는 중'
const COMMIT_PROGRESS_LABEL = '저장을 마무리하는 중'
const CLEAR_PROGRESS_LABEL = '기존 데이터를 지우는 중'
const EXPORT_READ_PROGRESS_LABEL = '저장된 데이터를 읽는 중'
const EXPORT_PROGRESS_LABEL = '백업을 만드는 중'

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
  showDbStep(EXPORT_READ_PROGRESS_LABEL)
  const entries: StoredEntry[] = []
  for (const storeName of storeNames) {
    stores[storeName] = []
    for (const entry of await readEntries(transaction.objectStore(storeName))) {
      entries.push(entry)
    }
  }
  await runChunksWithProgress(EXPORT_PROGRESS_LABEL, entries, async (chunk) => {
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
  const db = await openNoemaDB()
  const storeNames = Array.from(db.objectStoreNames)
  const transaction = db.transaction(storeNames, 'readwrite')
  const writes: (() => IDBRequest)[] = []
  const clears: Promise<undefined>[] = []
  showDbStep(CLEAR_PROGRESS_LABEL)
  storeNames.forEach((storeName) => {
    const store = transaction.objectStore(storeName)
    clears.push(awaitRequest(store.clear()))
    backup.stores[storeName]?.forEach((entry) => writes.push(() => writeEntry(store, entry)))
  })
  const completion = awaitTransaction(transaction)
  try {
    await Promise.all(clears)
    await runWritesWithProgress(IMPORT_PROGRESS_LABEL, writes)
    await convertLegacyDataIn(transaction, readBackupLegacyRecords(backup.stores))
    await convertLegacySideStoresIn(transaction)
    await rewriteLegacyPathsIn(transaction)
    if (isWordValueMissing) {
      await backfillWordValuesIn(transaction)
    }
    if (isCountLogStale) {
      await clearAndBackfillCountLogs(transaction)
    }
    showDbStep(COMMIT_PROGRESS_LABEL)
    await completion
  } finally {
    clearDbProgress()
  }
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
