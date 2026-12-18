import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { UniversalWordStoreNames } from './consts'
import { mergeUniversalWordIn } from './mergeUniversalWordTx'
import type { UniversalLexis } from './trieWalkTx'
import { listWordsByPrefixIn } from './trieWalkTx'
import type { AddedUniversalWord, RenamedUniversalWord } from './universalWordTx'
import {
  addUniversalWordIn,
  deleteUniversalWordIn,
  findUniversalWordIdIn,
  renameUniversalWordIn,
  restoreUniversalWordValueIn,
} from './universalWordTx'
import { countUniversalWordsIn, readWordIdsAtIn } from './wordSampleTx'

export function upsertUniversalWord(value: string): Promise<AddedUniversalWord> {
  return runWriteTransaction(UniversalWordStoreNames, (transaction) =>
    addUniversalWordIn(transaction, value, new Date()),
  )
}

export function deleteUniversalWord(wordId: string): Promise<boolean> {
  return runWriteTransaction(UniversalWordStoreNames, (transaction) =>
    deleteUniversalWordIn(transaction, wordId),
  )
}

export function renameUniversalWord(
  wordId: string,
  value: string,
): Promise<RenamedUniversalWord> {
  return runWriteTransaction(UniversalWordStoreNames, (transaction) =>
    renameUniversalWordIn(transaction, wordId, value, new Date()),
  )
}

export function mergeUniversalWord(
  wordId: string,
  replacementValue: string,
): Promise<AddedUniversalWord> {
  return runWriteTransaction(UniversalWordStoreNames, (transaction) =>
    mergeUniversalWordIn(transaction, wordId, replacementValue, new Date()),
  )
}

export async function getUniversalWordId(value: string): Promise<string | null> {
  const db = await openNoemaDB()
  return findUniversalWordIdIn(db.transaction(UniversalWordStoreNames), value)
}

export async function getUniversalWordValue(wordId: string): Promise<string | null> {
  const db = await openNoemaDB()
  return restoreUniversalWordValueIn(db.transaction(UniversalWordStoreNames), wordId)
}

export async function getUniversalWordValues(wordIds: string[]): Promise<(string | null)[]> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UniversalWordStoreNames)
  const values: (string | null)[] = []
  for (const wordId of wordIds) {
    values.push(await restoreUniversalWordValueIn(transaction, wordId))
  }
  return values
}

export async function getUniversalWordCount(): Promise<number> {
  const db = await openNoemaDB()
  return countUniversalWordsIn(db.transaction(UniversalWordStoreNames))
}

export async function getUniversalWordIdsAt(ascendingOrders: number[]): Promise<string[]> {
  const db = await openNoemaDB()
  return readWordIdsAtIn(db.transaction(UniversalWordStoreNames), ascendingOrders)
}

export async function getUniversalWordsByPrefix(
  prefix: string,
  n: number,
): Promise<UniversalLexis[]> {
  const db = await openNoemaDB()
  return listWordsByPrefixIn(db.transaction(UniversalWordStoreNames), prefix, n)
}
