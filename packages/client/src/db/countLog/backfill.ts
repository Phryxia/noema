import { UNIVERSAL_ENTITIES_STORE } from '../consts'
import { setDbProgress } from '../progress/dbProgress'
import { awaitRequest } from '../utils'
import { createEmptyLog, createLog, getBinDate } from './binning'
import { CountIndexNames, CountKinds, CountStoreNames, CountStores, TimeUnits } from './consts'
import type { CountKind, CountLog, TimeUnit } from './types'

const COUNT_PROGRESS_LABEL = '통계를 다시 세는 중'
const COUNT_PROGRESS_STEP = 500

export function clearAndBackfillCountLogs(transaction: IDBTransaction): Promise<void> {
  CountStoreNames.forEach((storeName) => transaction.objectStore(storeName).clear())
  return backfillCountLogs(transaction)
}

async function backfillCountLogs(transaction: IDBTransaction): Promise<void> {
  const binsByUnit: Record<TimeUnit, Map<number, CountLog>> = {
    hour: new Map(),
    day: new Map(),
    week: new Map(),
  }
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const counts = await Promise.all(
    CountKinds.map((kind) => awaitRequest(store.index(CountIndexNames[kind]).count())),
  )
  const total = counts.reduce((sum, count) => sum + count, 0)
  let done = 0
  for (const kind of CountKinds) {
    await forEachCreatedAt(store.index(CountIndexNames[kind]), (createdAt) => {
      done += 1
      if (done % COUNT_PROGRESS_STEP === 0) {
        setDbProgress({ label: COUNT_PROGRESS_LABEL, done, total })
      }
      TimeUnits.forEach((unit) => addToBin(binsByUnit[unit], unit, createdAt, kind))
    })
  }
  TimeUnits.forEach((unit) => writeUnit(transaction, unit, binsByUnit[unit]))
}

function forEachCreatedAt(index: IDBIndex, handle: (createdAt: Date) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = index.openKeyCursor()
    request.onsuccess = (): void => {
      const cursor = request.result
      if (!cursor) {
        resolve()
        return
      }
      const createdAt = new Date(String(cursor.key))
      if (!Number.isNaN(createdAt.getTime())) {
        handle(createdAt)
      }
      cursor.continue()
    }
    request.onerror = (): void => reject(request.error)
  })
}

function addToBin(
  bins: Map<number, CountLog>,
  unit: TimeUnit,
  createdAt: Date,
  kind: CountKind,
): void {
  const beginDate = getBinDate(unit, createdAt)
  const time = beginDate.getTime()
  const log = bins.get(time) ?? createEmptyLog(beginDate)
  log[kind] += 1
  bins.set(time, log)
}

function writeUnit(
  transaction: IDBTransaction,
  unit: TimeUnit,
  bins: Map<number, CountLog>,
): void {
  const deltaStore = transaction.objectStore(CountStores[unit].delta)
  const accStore = transaction.objectStore(CountStores[unit].acc)
  const totals = createEmptyLog(new Date(0))
  const logs = Array.from(bins.values()).sort(
    (a, b) => a.beginDate.getTime() - b.beginDate.getTime(),
  )
  logs.forEach((log) => {
    deltaStore.put(log)
    CountKinds.forEach((kind) => {
      totals[kind] += log[kind]
    })
    accStore.put(createLog(log.beginDate, totals))
  })
}
