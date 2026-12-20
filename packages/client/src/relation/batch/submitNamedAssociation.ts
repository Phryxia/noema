import type { BatchOutcome, BatchResultEntry } from './types'
import { TEACH_SOURCE_PREFIX } from '../consts'
import { findDuplicateTernaryRelationIdIn } from '../findDuplicateTernaryRelationId'
import type { WriteCounts } from '../relationWriteTx'
import { EmptyAnswer, EmptyComment } from '../../explore/consts'
import { submitAnswerIn } from '../../explore/submitAnswer'
import type { ResolvedWord } from '../../qna/types'

const BATCH_TYPE = 'NamedAssociation'

export async function submitNamedAssociationIn(
  transaction: IDBTransaction,
  tuple: ResolvedWord[],
  counts: WriteCounts,
): Promise<BatchResultEntry> {
  const wordIds = tuple.map((word) => word.wordId)
  const duplicateId = await findDuplicateTernaryRelationIdIn(transaction, BATCH_TYPE, {
    word1Id: wordIds[0],
    word2Id: wordIds[1],
    word3Id: wordIds[2],
  })
  if (duplicateId !== null) {
    return createBatchEntry(tuple, duplicateId, { kind: 'duplicate' })
  }
  const relationId = await submitAnswerIn(
    transaction,
    {
      question: { type: BATCH_TYPE, wordIds },
      answer: EmptyAnswer,
      comment: EmptyComment,
      sourcePrefix: TEACH_SOURCE_PREFIX,
    },
    counts,
  )
  return createBatchEntry(tuple, relationId, { kind: 'success' })
}

export function createBatchEntry(
  [word1, word2, word3]: ResolvedWord[],
  id: string | null,
  outcome: BatchOutcome,
): BatchResultEntry {
  return {
    id,
    outcome,
    type: BATCH_TYPE,
    createdAt: new Date(),
    words: [word1, word2],
    answer: { kind: 'selection', word: word3 },
    comment: null,
  }
}
