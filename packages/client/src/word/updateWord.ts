import { replaceBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { openNoemaDB } from '../db/openNoemaDB'
import { recordDeletion } from '../statistic/statistic.service'
import { RecentWordQueue } from '../uim/recent/consts'
import { listRecentSlotsIn, rewriteRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { replaceReferencesIn } from '../uim/relation/relationLookupTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { readUniversalWordIn } from '../uim/word/readWordTx'
import { deleteUniversalWordIn, renameUniversalWordIn } from '../uim/word/universalWordTx'
import { WordRewriteStoreNames } from './consts'

export type UpdateWordResult =
  | { type: 'noop' }
  | { type: 'merge-required' }
  | { type: 'renamed'; nodeId: string }
  | { type: 'merged'; nodeId: string }

export async function updateWord(
  nodeId: string,
  newValue: string,
  allowMerge = false,
): Promise<UpdateWordResult> {
  if (!newValue) {
    throw new Error('빈 문자열은 단어가 될 수 없다')
  }
  const result = await runWriteTransaction(WordRewriteStoreNames, (transaction) =>
    updateWordIn(transaction, nodeId, newValue, allowMerge),
  )
  if (result.type === 'merged') {
    recordDeletion(await openNoemaDB(), 'wordCount')
  }
  return result
}

async function updateWordIn(
  transaction: IDBTransaction,
  nodeId: string,
  newValue: string,
  allowMerge: boolean,
): Promise<UpdateWordResult> {
  if (!(await readUniversalWordIn(transaction, nodeId))) {
    throw new Error('존재하지 않는 단어는 수정할 수 없다')
  }
  const { isRenamed, occupantWordId } = await renameUniversalWordIn(
    transaction,
    nodeId,
    newValue,
    new Date(),
  )
  if (isRenamed) {
    await rewriteRecentSlotsIn(transaction, RecentWordQueue, nodeId, (slot) => ({
      ...slot,
      value: newValue,
    }))
    return { type: 'renamed', nodeId }
  }
  if (occupantWordId === null) {
    return { type: 'noop' }
  }
  if (!allowMerge) {
    return { type: 'merge-required' }
  }
  await mergeWordIn(transaction, nodeId, occupantWordId, newValue)
  return { type: 'merged', nodeId: occupantWordId }
}

async function mergeWordIn(
  transaction: IDBTransaction,
  sourceId: string,
  targetId: string,
  targetValue: string,
): Promise<void> {
  await replaceReferencesIn(transaction, sourceId, targetId)
  await replaceBiRelationWordReferencesIn(transaction, sourceId, targetId)

  const slots = await listRecentSlotsIn(transaction, RecentWordQueue)
  const hasTargetSlot = slots.some((slot) => slot.id === targetId)
  const target = await readUniversalWordIn(transaction, targetId)
  await rewriteRecentSlotsIn(transaction, RecentWordQueue, sourceId, () =>
    hasTargetSlot || !target
      ? null
      : { id: targetId, value: targetValue, createdAt: target.createdAt },
  )
  await deleteUniversalWordIn(transaction, sourceId)
}
