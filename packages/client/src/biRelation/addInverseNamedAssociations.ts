import { addInverseIfMissing } from './addInverseIfMissing'
import { getBiRelationsByWordIdIn } from './biRelationTx'
import { BI_RELATIONS_STORE, RELATIONS_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitTransaction } from '../db/utils'
import type { TernaryWords } from '../relation/types'
import { recordCreation } from '../statistic/statistic.service'

export async function addInverseNamedAssociations(words: TernaryWords): Promise<number> {
  const db = await openNoemaDB()
  const transaction = db.transaction([RELATIONS_STORE, BI_RELATIONS_STORE], 'readwrite')
  const biRelations = await getBiRelationsByWordIdIn(transaction, words.word3Id)
  const createdAt = new Date()
  let count = 0
  for (const { inverseWordId } of biRelations) {
    if (await addInverseIfMissing(transaction, words, inverseWordId, createdAt)) {
      count += 1
    }
  }
  await awaitTransaction(transaction)
  if (count) {
    recordCreation(db, 'relationCount', count)
  }
  return count
}
