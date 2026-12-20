import { backfillInverseRelations } from './backfillInverseRelations'
import { DUPLICATE_BI_RELATION_MESSAGE } from './consts'
import { addBiRelationIn, findBiRelationIdIn } from './biRelationTx'
import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation } from '../statistic/statistic.service'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { WordRewriteStoreNames } from '../word/consts'
import { addWord } from '../word/wordTx'

export interface SubmitBiRelationResult {
  backfilledCount: number
}

export interface AddedWordPair {
  wordId: string
  inverseWordId: string
  createdCount: number
}

export async function submitBiRelation(
  word: string,
  inverseWord: string,
): Promise<SubmitBiRelationResult> {
  const { backfilledCount, createdCount } = await runWriteTransaction(
    WordRewriteStoreNames,
    async (transaction) => {
      const pair = await addWordPairIn(transaction, word, inverseWord)
      return {
        backfilledCount: await submitBiRelationIn(transaction, pair.wordId, pair.inverseWordId),
        createdCount: pair.createdCount,
      }
    },
  )
  await recordWordPairCreation(createdCount)
  if (backfilledCount) {
    recordCreation(await openNoemaDB(), 'relationCount', backfilledCount)
  }
  return { backfilledCount }
}

export async function addWordPairIn(
  transaction: IDBTransaction,
  word: string,
  inverseWord: string,
): Promise<AddedWordPair> {
  const createdAt = new Date()
  const added = await addWord(transaction, word, createdAt)
  const addedInverse = await addWord(transaction, inverseWord, createdAt)
  return {
    wordId: added.nodeId,
    inverseWordId: addedInverse.nodeId,
    createdCount: Number(added.isCreated) + Number(addedInverse.isCreated),
  }
}

export async function recordWordPairCreation(createdCount: number): Promise<void> {
  if (createdCount) {
    recordCreation(await openNoemaDB(), 'wordCount', createdCount)
  }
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
