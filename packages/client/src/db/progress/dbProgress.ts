import { UNIVERSAL_ENTITIES_STORE } from '../consts'
import { awaitRequest } from '../utils'

export interface DbProgress {
  label: string
  done: number
  total: number
}

const PROGRESS_STEP = 500
const PAINT_DELAY = 50

let current: DbProgress | null = null
const listeners = new Set<() => void>()

export function subscribeDbProgress(listener: () => void): () => void {
  listeners.add(listener)
  return (): void => {
    listeners.delete(listener)
  }
}

export function getDbProgress(): DbProgress | null {
  return current
}

export function clearDbProgress(): void {
  setDbProgress(null)
}

export function clearDbProgressAfter(transaction: IDBTransaction): void {
  transaction.addEventListener('complete', clearDbProgress)
  transaction.addEventListener('abort', clearDbProgress)
}

export function showDbStep(label: string): void {
  setDbProgress({ label, done: 0, total: 0 })
}

export function paintDbStep(label: string): Promise<void> {
  showDbStep(label)
  return new Promise((resolve) => {
    setTimeout(resolve, PAINT_DELAY)
  })
}

export async function paintDbStepIn(transaction: IDBTransaction, label: string): Promise<void> {
  let isPainted = false
  void paintDbStep(label).then(() => {
    isPainted = true
  })
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  while (!isPainted) {
    await awaitRequest(store.getKey(''))
  }
}

export function yieldToPaint(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve)
  })
}

export async function runChunksWithProgress<T>(
  label: string,
  items: T[],
  runChunk: (chunk: T[]) => Promise<void>,
): Promise<void> {
  const total = items.length
  if (!total) {
    return
  }
  setDbProgress({ label, done: 0, total })
  for (let start = 0; start < total; start += PROGRESS_STEP) {
    const chunk = items.slice(start, start + PROGRESS_STEP)
    await runChunk(chunk)
    setDbProgress({ label, done: start + chunk.length, total })
  }
}

export function runWritesWithProgress(
  label: string,
  writes: (() => IDBRequest)[],
): Promise<void> {
  return runChunksWithProgress(label, writes, async (chunk) => {
    await Promise.all(chunk.map((write) => awaitRequest(write())))
  })
}

export function setDbProgress(next: DbProgress | null): void {
  current = next
  listeners.forEach((listener) => listener())
}
