import type { UniversalEntity } from './types'
import { getEntityIn } from './universalTx'

export type EntityReader = (id: string) => Promise<UniversalEntity | undefined>

export function createEntityReader(transaction: IDBTransaction): EntityReader {
  const pending = new Map<string, Promise<UniversalEntity | undefined>>()
  return (id) => {
    const cached = pending.get(id)
    if (cached) {
      return cached
    }
    const reading = getEntityIn(transaction, id)
    pending.set(id, reading)
    return reading
  }
}
