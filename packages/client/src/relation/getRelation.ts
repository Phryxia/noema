import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { readRelationIn } from './relationAdapterTx'
import type { Relation } from './types'

export async function getRelation(relationId: string): Promise<Relation | null> {
  const db = await openNoemaDB()
  return readRelationIn(db.transaction(UNIVERSAL_ENTITIES_STORE), relationId)
}
