import { hasBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { BI_RELATIONS_STORE, UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { listRelationIdsOfIn } from '../uim/relation/relationLookupTx'

export async function hasWordReferences(nodeId: string): Promise<boolean> {
  const db = await openNoemaDB()
  const transaction = db.transaction([UNIVERSAL_ENTITIES_STORE, BI_RELATIONS_STORE])
  const relationIds = await listRelationIdsOfIn(transaction, nodeId)
  if (relationIds.length) {
    return true
  }
  return hasBiRelationWordReferencesIn(transaction, nodeId)
}
