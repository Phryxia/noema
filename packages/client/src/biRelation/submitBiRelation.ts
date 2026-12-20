import { backfillInverseRelations } from './backfillInverseRelations'
import { DUPLICATE_BI_RELATION_MESSAGE } from './biRelation.service'
import { addBiRelationIn, findBiRelationIdIn } from './biRelationTx'
import { BI_RELATIONS_STORE, UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation } from '../statistic/statistic.service'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { createWord } from '../word/word.service'

export interface SubmitBiRelationResult {
  backfilledCount: number
}

export async function submitBiRelation(
  word: string,
  inverseWord: string,
): Promise<SubmitBiRelationResult> {
  const wordId = await createWord(word)
  const inverseWordId = await createWord(inverseWord)
  const backfilledCount = await runWriteTransaction(
    [BI_RELATIONS_STORE, UNIVERSAL_ENTITIES_STORE],
    (transaction) => submitBiRelationIn(transaction, wordId, inverseWordId),
  )
  if (backfilledCount) {
    recordCreation(await openNoemaDB(), 'relationCount', backfilledCount)
  }
  return { backfilledCount }
}

async function submitBiRelationIn(
  transaction: IDBTransaction,
  wordId: string,
  inverseWordId: string,
): Promise<number> {
  if ((await findBiRelationIdIn(transaction, wordId, inverseWordId)) !== null) {
    throw new Error(DUPLICATE_BI_RELATION_MESSAGE)
  }
  const createdAt = new Date()
  addBiRelationIn(transaction, wordId, inverseWordId, createdAt)
  let backfilledCount = await backfillInverseRelations(
    transaction,
    wordId,
    inverseWordId,
    createdAt,
  )
  const needsReversed =
    wordId !== inverseWordId &&
    (await findBiRelationIdIn(transaction, inverseWordId, wordId)) === null
  if (needsReversed) {
    addBiRelationIn(transaction, inverseWordId, wordId, createdAt)
    backfilledCount += await backfillInverseRelations(
      transaction,
      inverseWordId,
      wordId,
      createdAt,
    )
  }
  return backfilledCount
}
