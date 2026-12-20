import { createNewRelation } from './createNewRelation'
import { createSource, EXPLORE_SOURCE_PREFIX } from './createSource'
import type { AnswerDraft, CommentDraft } from './types'
import { addInverseNamedAssociationsIn } from '../biRelation/addInverseNamedAssociations'
import { assertNotDuplicateTernaryRelationIn } from '../relation/assertNotDuplicateTernaryRelation'
import { getTernaryWordIds } from '../relation/getTernaryWordIds'
import { toNewUniversalRelation } from '../relation/relationAdapterTx'
import {
  createTargetIn,
  createWriteCounts,
  recordWriteCounts,
  RelationWriteStoreNames,
} from '../relation/relationWriteTx'
import type { WriteCounts } from '../relation/relationWriteTx'
import type { RelationQuestion } from '../relation/types'
import { addUniversalRelationIn } from '../uim/relation/universalRelationTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { setPropsIn } from '../uim/universalTx'

export interface SubmitAnswerParams {
  question: RelationQuestion
  answer: AnswerDraft
  comment: CommentDraft
  sourcePrefix?: string
}

export async function submitAnswer(params: SubmitAnswerParams): Promise<string> {
  const counts = createWriteCounts()
  const relationId = await runWriteTransaction(RelationWriteStoreNames, (transaction) =>
    submitAnswerIn(transaction, params, counts),
  )
  await recordWriteCounts(counts)
  return relationId
}

export async function submitAnswerIn(
  transaction: IDBTransaction,
  { question, answer, comment, sourcePrefix }: SubmitAnswerParams,
  counts: WriteCounts,
): Promise<string> {
  const ternaryWords = getTernaryWordIds(question)
  await assertNotDuplicateTernaryRelationIn(transaction, question.type, ternaryWords)
  const previousSentenceCount = counts.sentenceIds.length
  const answerTarget = await createTargetIn(transaction, '문장', answer.text, '', counts)
  const commentTarget = await createTargetIn(
    transaction,
    comment.mode,
    comment.text,
    '',
    counts,
  )
  const newRelation = createNewRelation(question, {
    answer: answerTarget,
    comment: commentTarget,
  })
  const relationId = await addUniversalRelationIn(
    transaction,
    toNewUniversalRelation(newRelation),
    new Date(),
  )
  const source = createSource(relationId, sourcePrefix ?? EXPLORE_SOURCE_PREFIX)
  for (const sentenceId of counts.sentenceIds.slice(previousSentenceCount)) {
    await setPropsIn(transaction, sentenceId, { source })
  }
  const inverseCount = ternaryWords
    ? await addInverseNamedAssociationsIn(transaction, ternaryWords)
    : 0
  counts.relations += 1 + inverseCount
  return relationId
}
