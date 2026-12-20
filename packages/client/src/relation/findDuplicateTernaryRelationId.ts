import { findDuplicateNamedAssociationIdIn } from '../uim/relation/relationLookupTx'
import type { TernaryWords, WordRelationType } from './types'

export async function findDuplicateTernaryRelationIdIn(
  transaction: IDBTransaction,
  type: WordRelationType,
  words: TernaryWords,
  excludeRelationId?: string,
): Promise<string | null> {
  if (type !== 'NamedAssociation') {
    return null
  }
  return findDuplicateNamedAssociationIdIn(
    transaction,
    words.word1Id,
    words.word2Id,
    words.word3Id,
    excludeRelationId,
  )
}
