import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { listRelationIdsOfIn } from './relationLookupTx'
import { deleteUniversalRelationIn } from './universalRelationTx'

export function deleteUniversalRelation(id: string): Promise<boolean> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    deleteUniversalRelationIn(transaction, id),
  )
}

export async function getUniversalRelationIdsOf(nodeId: string): Promise<string[]> {
  const db = await openNoemaDB()
  return listRelationIdsOfIn(db.transaction(UNIVERSAL_ENTITIES_STORE), nodeId)
}
