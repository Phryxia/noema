import { UNIVERSAL_ENTITIES_STORE } from '../consts'
import { awaitRequest } from '../utils'
import type { DbStep } from './consts'

interface DbJob {
  title: string
  steps: DbStep[]
}

export interface DbProgress extends DbJob {
  step: DbStep
  done: number
  total: number
}

const PROGRESS_STEP = 500
const PAINT_DELAY = 50

let job: DbJob | null = null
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

export function beginDbJob(title: string, steps: DbStep[]): void {
  job = { title, steps }
  showDbStep(steps[0])
}

export function clearDbProgress(): void {
  job = null
  publish(null)
}

export function clearDbProgressAfter(transaction: IDBTransaction): void {
  transaction.addEventListener('complete', clearDbProgress)
  transaction.addEventListener('abort', clearDbProgress)
}

export function showDbStep(step: DbStep, done = 0, total = 0): void {
  if (job) {
    publish({ ...job, step, done, total })
  }
}

export function paintDbStep(step: DbStep): Promise<void> {
  showDbStep(step)
  return new Promise((resolve) => {
    setTimeout(resolve, PAINT_DELAY)
  })
}

export async function paintDbStepIn(transaction: IDBTransaction, step: DbStep): Promise<void> {
  let isPainted = false
  void paintDbStep(step).then(() => {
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
  step: DbStep,
  items: T[],
  runChunk: (chunk: T[]) => Promise<void>,
): Promise<void> {
  const total = items.length
  if (!total) {
    return
  }
  showDbStep(step, 0, total)
  for (let start = 0; start < total; start += PROGRESS_STEP) {
    const chunk = items.slice(start, start + PROGRESS_STEP)
    await runChunk(chunk)
    showDbStep(step, start + chunk.length, total)
  }
}

export function runWritesWithProgress(
  step: DbStep,
  writes: (() => IDBRequest)[],
): Promise<void> {
  return runChunksWithProgress(step, writes, async (chunk) => {
    await Promise.all(chunk.map((write) => awaitRequest(write())))
  })
}

function publish(next: DbProgress | null): void {
  current = next
  listeners.forEach((listener) => listener())
}
