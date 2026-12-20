import { addInverseIfMissing } from './addInverseIfMissing'
import { listRelationsNamedIn } from '../uim/relation/relationListTx'

export async function backfillInverseRelations(
  transaction: IDBTransaction,
  wordId: string,
  inverseWordId: string,
  createdAt: Date,
): Promise<number> {
  const relations = await listRelationsNamedIn(transaction, wordId)
  let count = 0
  for (const relation of relations) {
    if (relation.type !== 'NamedAssociation') {
      continue
    }
    const words = { word1Id: relation.from, word2Id: relation.to, word3Id: wordId }
    if (await addInverseIfMissing(transaction, words, inverseWordId, createdAt)) {
      count += 1
    }
  }
  return count
}
