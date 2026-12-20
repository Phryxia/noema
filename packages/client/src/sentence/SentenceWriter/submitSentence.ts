import { openNoemaDB } from '../../db/openNoemaDB'
import { recordCreation } from '../../statistic/statistic.service'
import { submitTags } from '../../tag/submitTags'
import type { TagEntry, TagResult } from '../../tag/types'
import { RecentSentenceQueue } from '../../uim/recent/consts'
import { rewriteRecentSlotsIn } from '../../uim/recent/recentQueueTx'
import { runWriteTransaction } from '../../uim/runWriteTransaction'
import { updateTextNodeIn } from '../../uim/text/textNodeTx'
import { checkIsBodyChanged } from '../../writer/checkIsBodyChanged'
import { addSentences, SentenceStoreNames } from '../sentenceTx'
import type { Sentence } from '../types'

export interface SentenceDraft {
  value: string
  source: string
  tags: string[]
}

export async function submitSentence(
  sentence: Sentence | undefined,
  tags: TagEntry[],
  draft: SentenceDraft,
): Promise<TagResult[]> {
  const sentenceId = await runWriteTransaction(SentenceStoreNames, (transaction) =>
    saveSentenceIn(transaction, sentence, draft),
  )
  if (!sentence) {
    recordCreation(await openNoemaDB(), 'sentenceCount')
  }
  return submitTags({ type: 'sentence', id: sentenceId }, tags, draft.tags)
}

async function saveSentenceIn(
  transaction: IDBTransaction,
  sentence: Sentence | undefined,
  { value, source }: SentenceDraft,
): Promise<string> {
  const now = new Date()
  if (!sentence) {
    const [sentenceId] = await addSentences(transaction, [value], source, now)
    return sentenceId
  }
  const { sentenceId } = sentence
  if (!checkIsBodyChanged({ value, source }, sentence)) {
    return sentenceId
  }
  if (!value) {
    throw new Error('빈 문자열은 문장이 될 수 없다')
  }
  if (await updateTextNodeIn(transaction, 'sentence', sentenceId, value, source, now)) {
    await rewriteRecentSlotsIn(transaction, RecentSentenceQueue, sentenceId, (slot) => ({
      ...slot,
      value,
    }))
  }
  return sentenceId
}
