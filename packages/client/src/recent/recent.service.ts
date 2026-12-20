import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitRequest } from '../db/utils'
import type { UniversalNode } from '../uim/types'
import { createRowJudge } from './createRowJudge'
import type {
  RecentCursor,
  RecentEntry,
  RecentFilter,
  RecentPage,
  RecentRange,
  RecentSource,
  RecentStart,
} from './types'

export async function getRecentPage<TEntry, TRow>(
  { indexName, toEntry, hydrate }: RecentSource<TEntry, TRow>,
  range: RecentRange,
  start: RecentStart,
  filter?: RecentFilter<TRow>,
): Promise<RecentPage<TEntry>> {
  const keyRange = createKeyRange(range)
  if (!keyRange) {
    return { entries: [], nextCursor: null }
  }
  const db = await openNoemaDB()
  const page = await readPage(
    openCreatedAtIndex(db, indexName).openCursor(keyRange, 'prev'),
    start,
    toEntry,
    filter?.accept,
  )
  if (!hydrate) {
    return { entries: page.rows as unknown as TEntry[], nextCursor: page.nextCursor }
  }
  return { entries: await hydrate(page.rows), nextCursor: page.nextCursor }
}

export async function getAllRecentRows<TEntry, TRow>(
  { indexName, toEntry }: RecentSource<TEntry, TRow>,
  range: RecentRange,
): Promise<TRow[]> {
  const keyRange = createKeyRange(range)
  if (!keyRange) {
    return []
  }
  const db = await openNoemaDB()
  const index = openCreatedAtIndex(db, indexName)
  const [keys, values] = await Promise.all([
    awaitRequest(index.getAllKeys(keyRange)),
    awaitRequest(index.getAll(keyRange)),
  ])
  return values.map((stored, position) => toEntry(String(keys[position]), stored)).reverse()
}

export function createRecentEntryReader(
  createdAtKey: string,
): (id: string, stored: unknown) => RecentEntry {
  return (id, stored) => {
    const { props } = stored as UniversalNode
    const entry: RecentEntry = {
      id,
      value: typeof props.value === 'string' ? props.value : '',
      createdAt: new Date(String(props[createdAtKey])),
    }
    if (typeof props.source === 'string') {
      entry.source = props.source
    }
    return entry
  }
}

function createKeyRange({ since, until }: RecentRange): IDBKeyRange | null {
  if (!since) {
    return IDBKeyRange.upperBound(until.toISOString())
  }
  if (since.getTime() > until.getTime()) {
    return null
  }
  return IDBKeyRange.bound(since.toISOString(), until.toISOString())
}

function openCreatedAtIndex(db: IDBDatabase, indexName: string): IDBIndex {
  const store = db.transaction(UNIVERSAL_ENTITIES_STORE).objectStore(UNIVERSAL_ENTITIES_STORE)
  if (!store.indexNames.contains(indexName)) {
    throw new Error(
      `${UNIVERSAL_ENTITIES_STORE}에 ${indexName} 인덱스가 없습니다. 열려 있는 DB가 버전 ${db.version}입니다. 이 앱을 띄운 다른 탭을 모두 닫고 새로고침해주세요`,
    )
  }
  return store.index(indexName)
}

interface RecentRowPage<TRow> {
  rows: TRow[]
  nextCursor: RecentCursor | null
}

function readPage<TRow>(
  request: IDBRequest<IDBCursorWithValue | null>,
  start: RecentStart,
  toEntry: (id: string, stored: unknown) => TRow,
  accept?: (row: TRow) => boolean,
): Promise<RecentRowPage<TRow>> {
  return new Promise<RecentRowPage<TRow>>((resolve, reject) => {
    const rows: TRow[] = []
    const judge = createRowJudge(start, accept)
    let pendingStart: RecentStart | null = checkNeedsJump(start, !!accept) ? start : null

    request.onsuccess = (): void => {
      const cursor = request.result
      if (!cursor) {
        resolve({ rows, nextCursor: null })
        return
      }
      if (pendingStart) {
        jumpToStart(cursor, pendingStart)
        pendingStart = null
        return
      }
      const row = toEntry(String(cursor.primaryKey), cursor.value)
      const verdict = judge(row, rows.length)
      if (verdict === 'stop') {
        resolve({ rows, nextCursor: toCursor(cursor) })
        return
      }
      if (verdict === 'collect') {
        rows.push(row)
      }
      cursor.continue()
    }

    request.onerror = (): void => reject(request.error)
  })
}

function checkNeedsJump(start: RecentStart, hasFilter: boolean): boolean {
  if (start.kind === 'cursor') {
    return true
  }
  return !hasFilter && !!start.offset
}

function jumpToStart(cursor: IDBCursorWithValue, start: RecentStart): void {
  if (start.kind === 'cursor') {
    cursor.continuePrimaryKey(start.cursor.createdAt, start.cursor.id)
    return
  }
  cursor.advance(start.offset)
}

function toCursor(cursor: IDBCursorWithValue): RecentCursor {
  return { createdAt: String(cursor.key), id: String(cursor.primaryKey) }
}
