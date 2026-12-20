import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { findDuplicateNamedAssociationIdIn } from '../uim/relation/relationLookupTx'
import type { TernaryWords, WordRelationType } from './types'

export async function findDuplicateTernaryRelationId(
  type: WordRelationType,
  words: TernaryWords,
  excludeRelationId?: string,
): Promise<string | null> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE)
  return findDuplicateTernaryRelationIdIn(transaction, type, words, excludeRelationId)
}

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
