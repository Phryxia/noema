import { RELATIONS_STORE } from '../db/consts'
import { findDuplicateTernaryRelationIdIn } from '../relation/findDuplicateTernaryRelationId'
import type { TernaryRelation, TernaryWords } from '../relation/types'

export async function addInverseIfMissing(
  transaction: IDBTransaction,
  words: TernaryWords,
  inverseWordId: number,
  createdAt: Date,
): Promise<boolean> {
  const inverse: TernaryWords = {
    word1Id: words.word2Id,
    word2Id: words.word1Id,
    word3Id: inverseWordId,
  }
  const duplicateId = await findDuplicateTernaryRelationIdIn(
    transaction,
    'NamedAssociation',
    inverse,
  )
  if (duplicateId !== null) {
    return false
  }
  const relation: Omit<TernaryRelation, 'relationId'> = {
    type: 'NamedAssociation',
    ...inverse,
    createdAt,
  }
  transaction.objectStore(RELATIONS_STORE).add(relation)
  return true
}
