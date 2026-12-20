import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import type { RelationSide } from '../uim/relation/relationEndsTx'
import type { UniversalRelationType } from '../uim/relation/types'
import { listRelationsIn } from './relationAdapterTx'
import type { Relation } from './types'

export async function getRelationsBySide<TRelation extends Relation>(
  nodeId: string,
  side: RelationSide,
  type: UniversalRelationType,
): Promise<TRelation[]> {
  const db = await openNoemaDB()
  return listRelationsIn<TRelation>(
    db.transaction(UNIVERSAL_ENTITIES_STORE),
    nodeId,
    side,
    type,
  )
}
