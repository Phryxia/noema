import { addInverseIfMissing } from './addInverseIfMissing'
import { RELATIONS_STORE, WORD3_ID_INDEX } from '../db/consts'
import { awaitRequest } from '../db/utils'
import type { WordRelation } from '../relation/types'

export async function backfillInverseRelations(
  transaction: IDBTransaction,
  wordId: number,
  inverseWordId: number,
  createdAt: Date,
): Promise<number> {
  const relations = await awaitRequest<WordRelation[]>(
    transaction.objectStore(RELATIONS_STORE).index(WORD3_ID_INDEX).getAll(wordId),
  )
  let count = 0
  for (const relation of relations) {
    if (relation.type !== 'NamedAssociation') {
      continue
    }
    if (await addInverseIfMissing(transaction, relation, inverseWordId, createdAt)) {
      count += 1
    }
  }
  return count
}
