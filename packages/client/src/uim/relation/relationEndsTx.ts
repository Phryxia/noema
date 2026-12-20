import { listEdgesBySideIn } from '../edgeIndexTx'
import type { UniversalRelation, UniversalRelationType } from './types'
import { checkIsRelationEdge, toUniversalRelation } from './universalRelationTx'

export type RelationSide = 'from' | 'to'

export async function listRelationsBySideIn(
  transaction: IDBTransaction,
  nodeId: string,
  side: RelationSide,
  type: UniversalRelationType,
): Promise<UniversalRelation[]> {
  const edges = await listEdgesBySideIn(transaction, nodeId, side)
  return edges
    .filter((edge) => checkIsRelationEdge(edge) && edge.props.type === type)
    .map(toUniversalRelation)
}
