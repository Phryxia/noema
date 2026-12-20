import { replaceBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { openNoemaDB } from '../db/openNoemaDB'
import { replaceReferencesIn } from '../uim/relation/relationLookupTx'
import { recordCreation, recordDeletion } from '../statistic/statistic.service'
import { RecentWordQueue } from '../uim/recent/consts'
import { rewriteRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { deleteUniversalWordIn } from '../uim/word/universalWordTx'
import { WordRewriteStoreNames } from './consts'
import { addWord } from './wordTx'

export async function deleteWordReplacingReferences(
  nodeId: string,
  replacementValue: string,
): Promise<void> {
  if (!replacementValue) {
    throw new Error('빈 문자열은 단어가 될 수 없다')
  }
  const isCreated = await runWriteTransaction(WordRewriteStoreNames, (transaction) =>
    replaceAndDeleteIn(transaction, nodeId, replacementValue),
  )
  const db = await openNoemaDB()
  if (isCreated) {
    recordCreation(db, 'wordCount')
  }
  recordDeletion(db, 'wordCount')
}

async function replaceAndDeleteIn(
  transaction: IDBTransaction,
  nodeId: string,
  replacementValue: string,
): Promise<boolean> {
  const replacement = await addWord(transaction, replacementValue, new Date())
  if (replacement.nodeId === nodeId) {
    throw new Error('삭제할 단어 자신으로는 대체할 수 없다')
  }
  await replaceReferencesIn(transaction, nodeId, replacement.nodeId)
  await replaceBiRelationWordReferencesIn(transaction, nodeId, replacement.nodeId)
  await deleteUniversalWordIn(transaction, nodeId)
  await rewriteRecentSlotsIn(transaction, RecentWordQueue, nodeId, () => null)
  return replacement.isCreated
}
