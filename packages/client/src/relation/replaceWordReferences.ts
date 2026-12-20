import { replaceBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { replaceReferencesIn } from '../uim/relation/relationLookupTx'

export async function replaceWordReferences(
  transaction: IDBTransaction,
  fromId: string,
  toId: string,
): Promise<void> {
  await replaceReferencesIn(transaction, fromId, toId)
  await replaceBiRelationWordReferencesIn(transaction, fromId, toId)
}
