import { BI_RELATIONS_STORE, COMMENT_INDEX, RELATIONS_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitRequest } from '../db/utils'
import { hasBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { NumericWordIndexNames } from './consts'

export async function hasWordReferences(nodeId: number): Promise<boolean> {
  const db = await openNoemaDB()
  const transaction = db.transaction([RELATIONS_STORE, BI_RELATIONS_STORE])
  const relationStore = transaction.objectStore(RELATIONS_STORE)

  for (const indexName of NumericWordIndexNames) {
    if (await awaitRequest(relationStore.index(indexName).count(nodeId))) {
      return true
    }
  }
  if (await awaitRequest(relationStore.index(COMMENT_INDEX).count(['word', nodeId]))) {
    return true
  }
  return hasBiRelationWordReferencesIn(transaction, nodeId)
}
