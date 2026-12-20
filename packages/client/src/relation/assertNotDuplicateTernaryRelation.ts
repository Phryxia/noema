import {
  findDuplicateTernaryRelationId,
  findDuplicateTernaryRelationIdIn,
} from './findDuplicateTernaryRelationId'
import type { TernaryWords, WordRelationType } from './types'

const DUPLICATE_RELATION_MESSAGE = '이미 있는 관계입니다'

export async function assertNotDuplicateTernaryRelation(
  type: WordRelationType,
  words: TernaryWords | null,
  excludeRelationId?: string,
): Promise<void> {
  if (!words) {
    return
  }
  const duplicateId = await findDuplicateTernaryRelationId(type, words, excludeRelationId)
  if (duplicateId !== null) {
    throw new Error(DUPLICATE_RELATION_MESSAGE)
  }
}

export async function assertNotDuplicateTernaryRelationIn(
  transaction: IDBTransaction,
  type: WordRelationType,
  words: TernaryWords | null,
  excludeRelationId?: string,
): Promise<void> {
  if (!words) {
    return
  }
  const duplicateId = await findDuplicateTernaryRelationIdIn(
    transaction,
    type,
    words,
    excludeRelationId,
  )
  if (duplicateId !== null) {
    throw new Error(DUPLICATE_RELATION_MESSAGE)
  }
}
