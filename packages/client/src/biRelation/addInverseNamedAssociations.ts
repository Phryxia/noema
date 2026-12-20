import { addInverseIfMissing } from './addInverseIfMissing'
import { getBiRelationsByWordIdIn } from './biRelationTx'
import type { TernaryWords } from '../relation/types'

export async function addInverseNamedAssociationsIn(
  transaction: IDBTransaction,
  words: TernaryWords,
): Promise<number> {
  const biRelations = await getBiRelationsByWordIdIn(transaction, words.word3Id)
  const createdAt = new Date()
  let added = 0
  for (const { inverseWordId } of biRelations) {
    if (await addInverseIfMissing(transaction, words, inverseWordId, createdAt)) {
      added += 1
    }
  }
  return added
}
