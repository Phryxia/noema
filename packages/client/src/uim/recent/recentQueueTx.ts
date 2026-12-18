import { awaitRequest } from '../../db/utils'

export interface RecentSlot {
  id: string
  createdAt: Date
  value?: string
}

export interface RecentQueue {
  storeName: string
  size: number
}

const NEXT_KEY = 'next'

export async function pushRecentSlotsIn(
  transaction: IDBTransaction,
  { storeName, size }: RecentQueue,
  slots: RecentSlot[],
): Promise<void> {
  const store = transaction.objectStore(storeName)
  let next = await awaitRequest<number>(store.get(NEXT_KEY))
  for (const slot of slots) {
    store.put(slot, next)
    next = (next + 1) % size
  }
  store.put(next, NEXT_KEY)
}

export async function rewriteRecentSlotsIn(
  transaction: IDBTransaction,
  { storeName, size }: RecentQueue,
  id: string,
  rewrite: (slot: RecentSlot) => RecentSlot | null,
): Promise<void> {
  const store = transaction.objectStore(storeName)
  for (let index = 0; index < size; index += 1) {
    const slot = await awaitRequest<RecentSlot | null | undefined>(store.get(index))
    if (slot?.id === id) {
      store.put(rewrite(slot), index)
    }
  }
}

export async function listRecentSlotsIn(
  transaction: IDBTransaction,
  { storeName, size }: RecentQueue,
): Promise<RecentSlot[]> {
  const store = transaction.objectStore(storeName)
  const next = await awaitRequest<number>(store.get(NEXT_KEY))
  const slots: RecentSlot[] = []
  for (let offset = 1; offset <= size; offset += 1) {
    const slot = await awaitRequest<RecentSlot | null | undefined>(
      store.get((next - offset + size) % size),
    )
    if (slot) {
      slots.push(slot)
    }
  }
  return slots
}
