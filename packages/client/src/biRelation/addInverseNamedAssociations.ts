import { addInverseIfMissing } from './addInverseIfMissing'
import { getBiRelationsByWordIdIn } from './biRelationTx'
import { BI_RELATIONS_STORE, UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import type { TernaryWords } from '../relation/types'
import { recordCreation } from '../statistic/statistic.service'
import { runWriteTransaction } from '../uim/runWriteTransaction'

export async function addInverseNamedAssociations(words: TernaryWords): Promise<number> {
  const count = await runWriteTransaction(
    [UNIVERSAL_ENTITIES_STORE, BI_RELATIONS_STORE],
    async (transaction) => {
      const biRelations = await getBiRelationsByWordIdIn(transaction, words.word3Id)
      const createdAt = new Date()
      let added = 0
      for (const { inverseWordId } of biRelations) {
        if (await addInverseIfMissing(transaction, words, inverseWordId, createdAt)) {
          added += 1
        }
      }
      return added
    },
  )
  if (count) {
    recordCreation(await openNoemaDB(), 'relationCount', count)
  }
  return count
}
