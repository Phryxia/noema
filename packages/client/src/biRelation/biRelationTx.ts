import type { BiRelation } from './types'
import { BI_RELATIONS_STORE, INVERSE_WORD_ID_INDEX, WORD_ID_INDEX } from '../db/consts'
import { awaitRequest } from '../db/utils'

export const BiRelationWordIndexNames = [WORD_ID_INDEX, INVERSE_WORD_ID_INDEX]

export async function findBiRelationIdIn(
  transaction: IDBTransaction,
  wordId: string,
  inverseWordId: string,
  excludeBiRelationId?: number,
): Promise<number | null> {
  const candidates = await getBiRelationsByWordIdIn(transaction, wordId)
  const duplicated = candidates.find(
    (biRelation) =>
      biRelation.inverseWordId === inverseWordId &&
      biRelation.biRelationId !== excludeBiRelationId,
  )
  return duplicated?.biRelationId ?? null
}

export function getBiRelationsByWordIdIn(
  transaction: IDBTransaction,
  wordId: string,
): Promise<BiRelation[]> {
  return awaitRequest<BiRelation[]>(
    transaction.objectStore(BI_RELATIONS_STORE).index(WORD_ID_INDEX).getAll(wordId),
  )
}

export function addBiRelationIn(
  transaction: IDBTransaction,
  wordId: string,
  inverseWordId: string,
  createdAt: Date,
): void {
  const biRelation: Omit<BiRelation, 'biRelationId'> = { wordId, inverseWordId, createdAt }
  transaction.objectStore(BI_RELATIONS_STORE).add(biRelation)
}

export async function hasBiRelationWordReferencesIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<boolean> {
  const store = transaction.objectStore(BI_RELATIONS_STORE)
  for (const indexName of BiRelationWordIndexNames) {
    if (await awaitRequest(store.index(indexName).count(nodeId))) {
      return true
    }
  }
  return false
}

export async function replaceBiRelationWordReferencesIn(
  transaction: IDBTransaction,
  fromId: string,
  toId: string,
): Promise<void> {
  const store = transaction.objectStore(BI_RELATIONS_STORE)
  const targets = new Map<number, BiRelation>()
  for (const indexName of BiRelationWordIndexNames) {
    const found = await awaitRequest<BiRelation[]>(store.index(indexName).getAll(fromId))
    found.forEach((biRelation) => targets.set(biRelation.biRelationId, biRelation))
  }
  for (const biRelation of targets.values()) {
    const wordId = biRelation.wordId === fromId ? toId : biRelation.wordId
    const inverseWordId = biRelation.inverseWordId === fromId ? toId : biRelation.inverseWordId
    const duplicateId = await findBiRelationIdIn(
      transaction,
      wordId,
      inverseWordId,
      biRelation.biRelationId,
    )
    if (duplicateId !== null) {
      store.delete(biRelation.biRelationId)
      continue
    }
    store.put({ ...biRelation, wordId, inverseWordId })
  }
}
