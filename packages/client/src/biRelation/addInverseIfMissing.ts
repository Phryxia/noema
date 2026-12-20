import { findDuplicateTernaryRelationIdIn } from '../relation/findDuplicateTernaryRelationId'
import type { TernaryWords } from '../relation/types'
import { addUniversalRelationIn } from '../uim/relation/universalRelationTx'

export async function addInverseIfMissing(
  transaction: IDBTransaction,
  words: TernaryWords,
  inverseWordId: string,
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
  await addUniversalRelationIn(
    transaction,
    {
      type: 'NamedAssociation',
      from: inverse.word1Id,
      to: inverse.word2Id,
      relationName: inverse.word3Id,
    },
    createdAt,
  )
  return true
}
