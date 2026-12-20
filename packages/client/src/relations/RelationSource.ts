import { hydrateRelationEntries } from './hydrateRelationEntries'
import type { RelationEntry } from './types'
import { UNIVERSAL_ENTITIES_STORE, UNIVERSAL_RELATION_CREATED_AT_INDEX } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import type { RecentSource } from '../recent/types'
import { toRelationsIn } from '../relation/relationAdapterTx'
import type { UniversalRelation } from '../uim/relation/types'
import { toUniversalRelation } from '../uim/relation/universalRelationTx'
import type { UniversalEdge } from '../uim/types'

export const RelationSource: RecentSource<RelationEntry, UniversalRelation> = {
  indexName: UNIVERSAL_RELATION_CREATED_AT_INDEX,
  toEntry: (_id, stored) => toUniversalRelation(stored as UniversalEdge),
  hydrate: hydrateUniversalRelations,
}

async function hydrateUniversalRelations(rows: UniversalRelation[]): Promise<RelationEntry[]> {
  const db = await openNoemaDB()
  const relations = await toRelationsIn(db.transaction(UNIVERSAL_ENTITIES_STORE), rows)
  return hydrateRelationEntries(relations)
}
