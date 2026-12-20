import { findBiRelationIdIn, getBiRelationsByWordIdIn } from './biRelationTx'
import { DUPLICATE_BI_RELATION_MESSAGE } from './consts'
import { addWordPairIn, recordWordPairCreation } from './submitBiRelation'
import type { BiRelation } from './types'
import { BI_RELATIONS_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitRequest, awaitTransaction } from '../db/utils'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { WordRewriteStoreNames } from '../word/consts'
import { getWordValues } from '../word/getWordValues'
import { getWordNodeId } from '../word/word.service'

export async function getBiRelations(): Promise<BiRelation[]> {
  const db = await openNoemaDB()
  const store = db.transaction(BI_RELATIONS_STORE).objectStore(BI_RELATIONS_STORE)
  const biRelations = await awaitRequest<BiRelation[]>(store.getAll())
  return biRelations.sort(compareRecency)
}

export async function findBiRelationIdByValues(
  word: string,
  inverseWord: string,
  excludeBiRelationId?: number,
): Promise<number | null> {
  const wordId = await getWordNodeId(word)
  const inverseWordId = await getWordNodeId(inverseWord)
  if (wordId === null || inverseWordId === null) {
    return null
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(BI_RELATIONS_STORE)
  return findBiRelationIdIn(transaction, wordId, inverseWordId, excludeBiRelationId)
}

export async function getInverseWordMap(nodeIds: string[]): Promise<Map<string, string[]>> {
  if (!nodeIds.length) {
    return new Map()
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(BI_RELATIONS_STORE)
  const found = await Promise.all(
    nodeIds.map((nodeId) => getBiRelationsByWordIdIn(transaction, nodeId)),
  )
  const inverseIdsByNodeId = new Map<string, string[]>()
  found.forEach((biRelations, index) => {
    if (biRelations.length) {
      inverseIdsByNodeId.set(
        nodeIds[index],
        biRelations.map((biRelation) => biRelation.inverseWordId),
      )
    }
  })
  const inverseIds = Array.from(new Set(Array.from(inverseIdsByNodeId.values()).flat()))
  const inverseValues = await getWordValues(inverseIds)
  const valueById = new Map(inverseIds.map((id, index) => [id, inverseValues[index]]))
  return new Map(
    Array.from(inverseIdsByNodeId, ([nodeId, ids]) => [
      nodeId,
      ids.map((id) => valueById.get(id) ?? ''),
    ]),
  )
}

export async function getInverseWordsByValue(word: string): Promise<string[]> {
  const nodeId = await getWordNodeId(word)
  if (nodeId === null) {
    return []
  }
  const inverseWordMap = await getInverseWordMap([nodeId])
  return inverseWordMap.get(nodeId) ?? []
}

export async function updateBiRelation(
  biRelationId: number,
  word: string,
  inverseWord: string,
): Promise<void> {
  const createdCount = await runWriteTransaction(WordRewriteStoreNames, async (transaction) => {
    const store = transaction.objectStore(BI_RELATIONS_STORE)
    const stored = await awaitRequest<BiRelation | undefined>(store.get(biRelationId))
    if (!stored) {
      throw new Error(`존재하지 않는 쌍방관계: ${biRelationId}`)
    }
    const pair = await addWordPairIn(transaction, word, inverseWord)
    const { wordId, inverseWordId } = pair
    if ((await findBiRelationIdIn(transaction, wordId, inverseWordId, biRelationId)) !== null) {
      throw new Error(DUPLICATE_BI_RELATION_MESSAGE)
    }
    store.put({ ...stored, wordId, inverseWordId, modifiedAt: new Date() })
    return pair.createdCount
  })
  await recordWordPairCreation(createdCount)
}

export async function deleteBiRelation(biRelationId: number): Promise<void> {
  const db = await openNoemaDB()
  const transaction = db.transaction(BI_RELATIONS_STORE, 'readwrite')
  transaction.objectStore(BI_RELATIONS_STORE).delete(biRelationId)
  await awaitTransaction(transaction)
}

function compareRecency(a: BiRelation, b: BiRelation): number {
  return b.createdAt.getTime() - a.createdAt.getTime() || b.biRelationId - a.biRelationId
}
