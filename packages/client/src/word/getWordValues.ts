import { openNoemaDB } from '../db/openNoemaDB'
import { UniversalWordStoreNames } from '../uim/word/consts'
import { readUniversalWordValuesIn } from '../uim/word/readWordValuesTx'

export async function getWordValues(nodeIds: string[]): Promise<string[]> {
  if (!nodeIds.length) {
    return []
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(UniversalWordStoreNames)
  const values = await readUniversalWordValuesIn(transaction, nodeIds)
  return values.map((value) => value ?? '')
}
