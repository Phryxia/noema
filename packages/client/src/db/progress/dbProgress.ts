export interface DbProgress {
  label: string
  done: number
  total: number
}

const PROGRESS_STEP = 500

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

export function runWritesWithProgress(label: string, writes: (() => IDBRequest)[]): void {
  const total = writes.length
  if (!total) {
    return
  }
  setDbProgress({ label, done: 0, total })
  writes.forEach((write, index) => {
    const request = write()
    const done = index + 1
    if (done % PROGRESS_STEP === 0 || done === total) {
      request.onsuccess = (): void => setDbProgress({ label, done, total })
    }
  })
}

function setDbProgress(next: DbProgress | null): void {
  current = next
  listeners.forEach((listener) => listener())
}
