import { createNewRelation } from './createNewRelation'
import { createSource, EXPLORE_SOURCE_PREFIX } from './createSource'
import type { AnswerDraft, CommentDraft } from './types'
import { addInverseNamedAssociations } from '../biRelation/addInverseNamedAssociations'
import { openNoemaDB } from '../db/openNoemaDB'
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
import { recordCreation } from '../statistic/statistic.service'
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
  recordCreation(await openNoemaDB(), 'relationCount')

  const ternaryWords = getTernaryWordIds(params.question)
  if (ternaryWords) {
    await addInverseNamedAssociations(ternaryWords)
  }
  return relationId
}

async function submitAnswerIn(
  transaction: IDBTransaction,
  { question, answer, comment, sourcePrefix }: SubmitAnswerParams,
  counts: WriteCounts,
): Promise<string> {
  await assertNotDuplicateTernaryRelationIn(
    transaction,
    question.type,
    getTernaryWordIds(question),
  )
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
  for (const sentenceId of counts.sentenceIds) {
    await setPropsIn(transaction, sentenceId, { source })
  }
  return relationId
}
