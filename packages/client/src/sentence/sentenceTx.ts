import { RECENT_SENTENCES_STORE, UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { RecentSentenceQueue } from '../uim/recent/consts'
import { pushRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { addTextNodeIn, readTextIn } from '../uim/text/textNodeTx'
import type { Sentence } from './types'

export const SentenceStoreNames = [UNIVERSAL_ENTITIES_STORE, RECENT_SENTENCES_STORE]

export async function addSentences(
  transaction: IDBTransaction,
  values: string[],
  source: string,
  createdAt: Date,
): Promise<string[]> {
  const sentenceIds: string[] = []
  for (const value of values) {
    sentenceIds.push(await addTextNodeIn(transaction, 'sentence', value, source, createdAt))
  }
  await pushRecentSlotsIn(
    transaction,
    RecentSentenceQueue,
    sentenceIds.map((id, index) => ({ id, value: values[index], createdAt })),
  )
  return sentenceIds
}

export async function readSentenceIn(
  transaction: IDBTransaction,
  sentenceId: string,
): Promise<Sentence | null> {
  const text = await readTextIn(transaction, 'sentence', sentenceId)
  if (!text) {
    return null
  }
  const { id, ...rest } = text
  return { sentenceId: id, ...rest }
}
