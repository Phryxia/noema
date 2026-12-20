import { TEACH_SOURCE_PREFIX } from './consts'
import {
  addWordsIn,
  createWriteCounts,
  recordWriteCounts,
  RelationWriteStoreNames,
} from './relationWriteTx'
import type { WordRelationType } from './types'
import { submitAnswerIn } from '../explore/submitAnswer'
import type { AnswerDraft, CommentDraft } from '../explore/types'
import { runWriteTransaction } from '../uim/runWriteTransaction'

export interface SubmitRelationParams {
  type: WordRelationType
  words: string[]
  answer: AnswerDraft
  comment: CommentDraft
}

export async function submitRelation({
  type,
  words,
  answer,
  comment,
}: SubmitRelationParams): Promise<void> {
  const counts = createWriteCounts()
  await runWriteTransaction(RelationWriteStoreNames, async (transaction) => {
    const wordIds = await addWordsIn(transaction, words.filter(Boolean), counts)
    await submitAnswerIn(
      transaction,
      { question: { type, wordIds }, answer, comment, sourcePrefix: TEACH_SOURCE_PREFIX },
      counts,
    )
  })
  await recordWriteCounts(counts)
}
