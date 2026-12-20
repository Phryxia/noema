import { RecentWordQueue } from '../uim/recent/consts'
import { pushRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { addUniversalWordIn } from '../uim/word/universalWordTx'

export interface AddedWord {
  nodeId: string
  isCreated: boolean
}

export async function addWord(
  transaction: IDBTransaction,
  value: string,
  createdAt: Date,
): Promise<AddedWord> {
  const { wordId, isCreated } = await addUniversalWordIn(transaction, value, createdAt)
  if (isCreated) {
    await pushRecentSlotsIn(transaction, RecentWordQueue, [{ id: wordId, value, createdAt }])
  }
  return { nodeId: wordId, isCreated }
}
