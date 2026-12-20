import { openNoemaDB } from '../../db/openNoemaDB'
import { UniversalWordStoreNames } from './consts'
import { countUniversalWordsIn, readWordIdsAtIn } from './wordSampleTx'

export async function getUniversalWordCount(): Promise<number> {
  const db = await openNoemaDB()
  return countUniversalWordsIn(db.transaction(UniversalWordStoreNames))
}

export async function getUniversalWordIdsAt(ascendingOrders: number[]): Promise<string[]> {
  const db = await openNoemaDB()
  return readWordIdsAtIn(db.transaction(UniversalWordStoreNames), ascendingOrders)
}
