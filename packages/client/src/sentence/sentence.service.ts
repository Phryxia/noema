import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation, recordDeletion } from '../statistic/statistic.service'
import { RecentSentenceQueue } from '../uim/recent/consts'
import { listRecentSlotsIn, rewriteRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { deleteTextNodeIn, updateTextNodeIn } from '../uim/text/textNodeTx'
import { addSentences, readSentenceIn, SentenceStoreNames } from './sentenceTx'
import type { RecentSentence, Sentence } from './types'

export async function createSentence(value: string, source: string): Promise<string> {
  const [sentenceId] = await runWriteTransaction(SentenceStoreNames, (transaction) =>
    addSentences(transaction, [value], source, new Date()),
  )
  recordCreation(await openNoemaDB(), 'sentenceCount')
  return sentenceId
}

export async function updateSentence(
  sentenceId: string,
  value: string,
  source: string,
): Promise<void> {
  if (!value) {
    throw new Error('빈 문자열은 문장이 될 수 없다')
  }
  await runWriteTransaction(SentenceStoreNames, async (transaction) => {
    const isUpdated = await updateTextNodeIn(
      transaction,
      'sentence',
      sentenceId,
      value,
      source,
      new Date(),
    )
    if (!isUpdated) {
      return
    }
    await rewriteRecentSlotsIn(transaction, RecentSentenceQueue, sentenceId, (slot) => ({
      ...slot,
      value,
    }))
  })
}

export async function deleteSentence(sentenceId: string): Promise<void> {
  const wasExisting = await runWriteTransaction(SentenceStoreNames, async (transaction) => {
    const isDeleted = await deleteTextNodeIn(transaction, 'sentence', sentenceId)
    await rewriteRecentSlotsIn(transaction, RecentSentenceQueue, sentenceId, () => null)
    return isDeleted
  })
  if (wasExisting) {
    recordDeletion(await openNoemaDB(), 'sentenceCount')
  }
}

export async function getSentence(sentenceId: string): Promise<Sentence | null> {
  const db = await openNoemaDB()
  return readSentenceIn(db.transaction(SentenceStoreNames), sentenceId)
}

export async function getRecentSentences(): Promise<RecentSentence[]> {
  const db = await openNoemaDB()
  const slots = await listRecentSlotsIn(db.transaction(SentenceStoreNames), RecentSentenceQueue)
  return slots.map(({ id, value, createdAt }) => ({
    sentenceId: id,
    value: value ?? '',
    createdAt,
  }))
}
