import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { UniversalWordStoreNames } from './consts'
import type { AddedUniversalWord } from './universalWordTx'
import {
  addUniversalWordIn,
  findUniversalWordIdIn,
  restoreUniversalWordValueIn,
} from './universalWordTx'

export function upsertUniversalWord(value: string): Promise<AddedUniversalWord> {
  return runWriteTransaction(UniversalWordStoreNames, (transaction) =>
    addUniversalWordIn(transaction, value, new Date()),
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
