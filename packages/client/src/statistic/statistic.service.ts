import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { CountIndexNames } from '../db/countLog/consts'
import { createEmptyLog, createLog, getBinDate } from '../db/countLog/binning'
import { CountStoreNames, CountStores, TimeUnits } from '../db/countLog/consts'
import type { ChartMode, CountKind, CountLog, TimeUnit, Totals } from '../db/countLog/types'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitRequest } from '../db/utils'
import { createBins } from './utils'

const TotalStoreNames = [UNIVERSAL_ENTITIES_STORE]

export async function getTotals(): Promise<Totals> {
  const db = await openNoemaDB()
  return readTotals(db.transaction(TotalStoreNames))
}

export function recordCreation(db: IDBDatabase, kind: CountKind, amount: number = 1): void {
  recordCountChange(db, kind, amount)
}

export function recordDeletion(db: IDBDatabase, kind: CountKind, amount: number = 1): void {
  recordCountChange(db, kind, -amount)
}

export async function getCountLogs(unit: TimeUnit, mode: ChartMode): Promise<CountLog[]> {
  const bins = createBins(unit, new Date())
  const db = await openNoemaDB()
  const storeName = CountStores[unit][mode]
  const store = db.transaction(storeName).objectStore(storeName)
  const logs = await awaitRequest<CountLog[]>(store.getAll(IDBKeyRange.lowerBound(bins[0])))
  if (mode === 'delta') {
    return fillDeltaBins(bins, logs)
  }
  return fillAccBins(bins, logs, await getLastLogBefore(store, bins[0]))
}

function recordCountChange(db: IDBDatabase, kind: CountKind, amount: number): void {
  const transaction = db.transaction([...TotalStoreNames, ...CountStoreNames], 'readwrite')
  void writeCountLogs(transaction, kind, amount)
}

async function writeCountLogs(
  transaction: IDBTransaction,
  kind: CountKind,
  amount: number,
): Promise<void> {
  const totals = await readTotals(transaction)
  const now = new Date()
  for (const unit of TimeUnits) {
    const beginDate = getBinDate(unit, now)
    const deltaStore = transaction.objectStore(CountStores[unit].delta)
    const stored = await awaitRequest<CountLog | undefined>(deltaStore.get(beginDate))
    const delta = stored ?? createEmptyLog(beginDate)
    delta[kind] += amount
    deltaStore.put(delta)
    transaction.objectStore(CountStores[unit].acc).put(createLog(beginDate, totals))
  }
}

async function readTotals(transaction: IDBTransaction): Promise<Totals> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const count = (kind: CountKind): Promise<number> =>
    awaitRequest<number>(store.index(CountIndexNames[kind]).count())
  return {
    wordCount: await count('wordCount'),
    sentenceCount: await count('sentenceCount'),
    documentCount: await count('documentCount'),
    relationCount: await count('relationCount'),
  }
}

async function getLastLogBefore(
  store: IDBObjectStore,
  beginDate: Date,
): Promise<CountLog | undefined> {
  const cursor = await awaitRequest<IDBCursorWithValue | null>(
    store.openCursor(IDBKeyRange.upperBound(beginDate, true), 'prev'),
  )
  return cursor?.value
}

function fillDeltaBins(bins: Date[], logs: CountLog[]): CountLog[] {
  const logByTime = createLogMap(logs)
  return bins.map(
    (beginDate) => logByTime.get(beginDate.getTime()) ?? createEmptyLog(beginDate),
  )
}

function fillAccBins(
  bins: Date[],
  logs: CountLog[],
  lastBefore: CountLog | undefined,
): CountLog[] {
  const logByTime = createLogMap(logs)
  let carried = lastBefore ?? createEmptyLog(bins[0])
  return bins.map((beginDate) => {
    const log = logByTime.get(beginDate.getTime())
    if (!log) {
      return createLog(beginDate, carried)
    }
    carried = log
    return log
  })
}

function createLogMap(logs: CountLog[]): Map<number, CountLog> {
  return new Map(logs.map((log) => [log.beginDate.getTime(), log]))
}
