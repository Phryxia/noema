import { backfillInverseRelations } from './backfillInverseRelations'
import { DUPLICATE_BI_RELATION_MESSAGE } from './biRelation.service'
import { addBiRelationIn, findBiRelationIdIn } from './biRelationTx'
import { BI_RELATIONS_STORE, RELATIONS_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitTransaction } from '../db/utils'
import { recordCreation } from '../statistic/statistic.service'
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

  const db = await openNoemaDB()
  const transaction = db.transaction([BI_RELATIONS_STORE, RELATIONS_STORE], 'readwrite')
  if ((await findBiRelationIdIn(transaction, wordId, inverseWordId)) !== null) {
    transaction.abort()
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
  if (await checkNeedsReversed(transaction, wordId, inverseWordId)) {
    addBiRelationIn(transaction, inverseWordId, wordId, createdAt)
    backfilledCount += await backfillInverseRelations(
      transaction,
      inverseWordId,
      wordId,
      createdAt,
    )
  }
  await awaitTransaction(transaction)
  if (backfilledCount) {
    recordCreation(db, 'relationCount', backfilledCount)
  }
  return { backfilledCount }
}

async function checkNeedsReversed(
  transaction: IDBTransaction,
  wordId: number,
  inverseWordId: number,
): Promise<boolean> {
  if (wordId === inverseWordId) {
    return false
  }
  return (await findBiRelationIdIn(transaction, inverseWordId, wordId)) === null
}
