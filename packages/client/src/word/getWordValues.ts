import { openNoemaDB } from '../db/openNoemaDB'
import { UniversalWordStoreNames } from '../uim/word/consts'
import { restoreUniversalWordValuesIn } from '../uim/word/restoreWordValuesTx'

export async function getWordValues(nodeIds: string[]): Promise<string[]> {
  if (!nodeIds.length) {
    return []
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(UniversalWordStoreNames)
  const values = await restoreUniversalWordValuesIn(transaction, nodeIds)
  return values.map((value) => value ?? '')
}
