import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation, recordDeletion } from '../statistic/statistic.service'
import { RecentWordQueue } from '../uim/recent/consts'
import { listRecentSlotsIn, rewriteRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { readUniversalWordIn } from '../uim/word/readWordTx'
import { listWordsByPrefixIn } from '../uim/word/trieWalkTx'
import {
  deleteUniversalWordIn,
  findUniversalWordIdIn,
  restoreUniversalWordValueIn,
} from '../uim/word/universalWordTx'
import { WordStoreNames } from './consts'
import type { Lexis, RecentWord, WordNode } from './types'
import type { AddedWord } from './wordTx'
import { addWord } from './wordTx'

export async function createWord(value: string): Promise<string> {
  const { nodeId } = await upsertWord(value)
  return nodeId
}

export async function upsertWord(value: string): Promise<AddedWord> {
  const added = await runWriteTransaction(WordStoreNames, (transaction) =>
    addWord(transaction, value, new Date()),
  )
  if (added.isCreated) {
    recordCreation(await openNoemaDB(), 'wordCount')
  }
  return added
}

export async function deleteWord(nodeId: string): Promise<void> {
  const wasWord = await runWriteTransaction(WordStoreNames, async (transaction) => {
    if (!(await deleteUniversalWordIn(transaction, nodeId))) {
      return false
    }
    await rewriteRecentSlotsIn(transaction, RecentWordQueue, nodeId, () => null)
    return true
  })
  if (wasWord) {
    recordDeletion(await openNoemaDB(), 'wordCount')
  }
}

export async function getWordNodeId(word: string): Promise<string | null> {
  const db = await openNoemaDB()
  return findUniversalWordIdIn(db.transaction(WordStoreNames), word)
}

export async function getWordNode(wordId: string): Promise<WordNode | null> {
  const db = await openNoemaDB()
  const transaction = db.transaction(WordStoreNames)
  const found = await readUniversalWordIn(transaction, wordId)
  const value = found ? await restoreUniversalWordValueIn(transaction, wordId) : null
  if (!found || value === null) {
    return null
  }
  const { id, ...rest } = found
  return { nodeId: id, value, ...rest }
}

export async function findWordRedirectId(wordOrId: string): Promise<string | null> {
  const db = await openNoemaDB()
  const transaction = db.transaction(WordStoreNames)
  if (await readUniversalWordIn(transaction, wordOrId)) {
    return null
  }
  return findUniversalWordIdIn(transaction, wordOrId)
}

export async function getWordsByPrefix(prefix: string, n: number): Promise<Lexis[]> {
  const db = await openNoemaDB()
  const words = await listWordsByPrefixIn(db.transaction(WordStoreNames), prefix, n)
  return words.map(({ wordId, value }) => ({ nodeId: wordId, value }))
}

export async function getRecentWords(): Promise<RecentWord[]> {
  const db = await openNoemaDB()
  const slots = await listRecentSlotsIn(db.transaction(WordStoreNames), RecentWordQueue)
  return slots.map(({ id, value, createdAt }) => ({
    nodeId: id,
    value: value ?? '',
    createdAt,
  }))
}
