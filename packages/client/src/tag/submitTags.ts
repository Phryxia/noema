import { normalizeTagValues } from './normalizeTagValues'
import type { TagEntry, TagResult, TagTarget } from './types'
import { RECENT_WORDS_STORE, UNIVERSAL_ENTITIES_STORE, WORD_META_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation, recordDeletion } from '../statistic/statistic.service'
import {
  addUniversalRelationIn,
  deleteUniversalRelationIn,
} from '../uim/relation/universalRelationTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { getErrorMessage } from '../utils/getErrorMessage'
import { addWord } from '../word/wordTx'

export const TagStoreNames = [WORD_META_STORE, UNIVERSAL_ENTITIES_STORE, RECENT_WORDS_STORE]

interface TagCounts {
  createdWords: number
  added: number
}

export async function submitTags(
  storeNames: string[],
  previous: TagEntry[],
  values: string[],
  saveTargetIn: (transaction: IDBTransaction) => Promise<TagTarget>,
): Promise<TagResult[]> {
  const next = normalizeTagValues(values)
  const previousValues = new Set(previous.map((entry) => entry.word.value))
  const nextValues = new Set(next)
  const added = next.filter((value) => !previousValues.has(value))
  const removed = previous.filter((entry) => !nextValues.has(entry.word.value))

  const counts: TagCounts = { createdWords: 0, added: 0 }
  const results = await runWriteTransaction(storeNames, async (transaction) => {
    const target = await saveTargetIn(transaction)
    const written = await addTagsIn(transaction, target, added, counts)
    for (const entry of removed) {
      await deleteUniversalRelationIn(transaction, entry.id)
      written.push({ value: entry.word.value, outcome: { kind: 'removed' } })
    }
    return written
  })
  await recordTagCounts(counts, removed.length)
  return results
}

async function recordTagCounts(counts: TagCounts, removedCount: number): Promise<void> {
  const db = await openNoemaDB()
  if (counts.createdWords) {
    recordCreation(db, 'wordCount', counts.createdWords)
  }
  if (counts.added) {
    recordCreation(db, 'relationCount', counts.added)
  }
  if (removedCount) {
    recordDeletion(db, 'relationCount', removedCount)
  }
}

async function addTagsIn(
  transaction: IDBTransaction,
  target: TagTarget,
  values: string[],
  counts: TagCounts,
): Promise<TagResult[]> {
  const createdAt = new Date()
  const results: TagResult[] = []
  for (const value of values) {
    try {
      const { nodeId, isCreated } = await addWord(transaction, value, createdAt)
      await addUniversalRelationIn(
        transaction,
        { type: 'Tag', from: target.id, to: nodeId },
        createdAt,
      )
      counts.added += 1
      counts.createdWords += isCreated ? 1 : 0
      results.push({ value, outcome: { kind: 'added' } })
    } catch (error) {
      results.push({ value, outcome: { kind: 'failure', reason: getErrorMessage(error) } })
    }
  }
  return results
}
