import { createNewRelation } from '../explore/createNewRelation'
import { createSource } from '../explore/createSource'
import type { AnswerDraft, CommentDraft } from '../explore/types'
import { readSentenceIn } from '../sentence/sentenceTx'
import { updateUniversalRelationIn } from '../uim/relation/universalRelationTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import type { TextWriterMode } from '../writer/types'
import { assertNotDuplicateTernaryRelationIn } from './assertNotDuplicateTernaryRelation'
import { TEACH_SOURCE_PREFIX } from './consts'
import { getRelationAnswer } from './getRelationAnswer'
import { getTernaryWordIds } from './getTernaryWordIds'
import { toNewUniversalRelation } from './relationAdapterTx'
import {
  addWordsIn,
  createTargetIn,
  createWriteCounts,
  recordWriteCounts,
  RelationWriteStoreNames,
} from './relationWriteTx'
import type { WriteCounts } from './relationWriteTx'
import type { RelationQuestion, WordRelation, WordOrSentence } from './types'

export interface UpdateRelationParams {
  relation: WordRelation
  words: string[]
  answer: AnswerDraft
  comment: CommentDraft
}

export async function updateRelation(params: UpdateRelationParams): Promise<void> {
  const counts = createWriteCounts()
  await runWriteTransaction(RelationWriteStoreNames, (transaction) =>
    updateRelationIn(transaction, params, counts),
  )
  await recordWriteCounts(counts)
}

async function updateRelationIn(
  transaction: IDBTransaction,
  { relation, words, answer, comment }: UpdateRelationParams,
  counts: WriteCounts,
): Promise<void> {
  const { relationId, type } = relation
  const wordIds = await addWordsIn(transaction, words.filter(Boolean), counts)
  const question: RelationQuestion = { type, wordIds }
  await assertNotDuplicateTernaryRelationIn(
    transaction,
    type,
    getTernaryWordIds(question),
    relationId,
  )

  const source = createSource(relationId, TEACH_SOURCE_PREFIX)
  const answerTarget = await resolveTargetIn(
    transaction,
    getRelationAnswer(relation),
    { mode: '문장', text: answer.text },
    source,
    counts,
  )
  const commentTarget = await resolveTargetIn(
    transaction,
    relation.comment,
    comment,
    source,
    counts,
  )
  const newRelation = createNewRelation(question, {
    answer: answerTarget,
    comment: commentTarget,
  })
  await updateUniversalRelationIn(
    transaction,
    relationId,
    toNewUniversalRelation(newRelation),
    new Date(),
  )
}

async function resolveTargetIn(
  transaction: IDBTransaction,
  previous: WordOrSentence | null | undefined,
  { mode, text }: { mode: TextWriterMode; text: string },
  fallbackSource: string,
  counts: WriteCounts,
): Promise<WordOrSentence | null> {
  if (!text || mode === '단어' || previous?.type !== 'sentence') {
    return createTargetIn(transaction, mode, text, fallbackSource, counts)
  }
  const sentence = await readSentenceIn(transaction, previous.id)
  if (sentence?.value === text) {
    return previous
  }
  return createTargetIn(transaction, mode, text, sentence?.source ?? fallbackSource, counts)
}
