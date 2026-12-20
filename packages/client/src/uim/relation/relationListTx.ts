import {
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_RELATION_CREATED_AT_INDEX,
  UNIVERSAL_RELATION_NAME_INDEX,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalEdge } from '../types'
import { UniversalRelationSpecs } from './consts'
import type { UniversalRelation } from './types'
import { toUniversalRelation } from './universalRelationTx'

export async function listAllRelationsIn(
  transaction: IDBTransaction,
): Promise<UniversalRelation[]> {
  return listByIndexIn(transaction, UNIVERSAL_RELATION_CREATED_AT_INDEX)
}

export async function listRelationsNamedIn(
  transaction: IDBTransaction,
  relationNameId: string,
): Promise<UniversalRelation[]> {
  return listByIndexIn(transaction, UNIVERSAL_RELATION_NAME_INDEX, relationNameId)
}

async function listByIndexIn(
  transaction: IDBTransaction,
  indexName: string,
  key?: IDBValidKey,
): Promise<UniversalRelation[]> {
  const index = transaction.objectStore(UNIVERSAL_ENTITIES_STORE).index(indexName)
  const edges = await awaitRequest<UniversalEdge[]>(index.getAll(key))
  return edges
    .filter((edge) => edge.type === 'edge' && String(edge.props.type) in UniversalRelationSpecs)
    .map(toUniversalRelation)
}
