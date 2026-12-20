import {
  UNIVERSAL_EDGE_FROM_INDEX,
  UNIVERSAL_EDGE_TO_INDEX,
  UNIVERSAL_ENTITIES_STORE,
} from '../db/consts'
import { awaitRequest } from '../db/utils'
import type { UniversalEdge, UniversalEntity } from './types'

export type EdgeSide = 'from' | 'to'

export async function listEdgesBySideIn(
  transaction: IDBTransaction,
  nodeId: string,
  side: EdgeSide,
): Promise<UniversalEdge[]> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const indexName = side === 'from' ? UNIVERSAL_EDGE_FROM_INDEX : UNIVERSAL_EDGE_TO_INDEX
  const [node, edges] = await Promise.all([
    awaitRequest<UniversalEntity | undefined>(store.get(nodeId)),
    awaitRequest<UniversalEdge[]>(store.index(indexName).getAll(nodeId)),
  ])
  if (node?.type !== 'node') {
    return []
  }
  const edgeById = new Map(edges.map((edge) => [edge.id, edge]))
  const edgeIds = side === 'from' ? node.outlets : node.inlets
  return edgeIds.flatMap((edgeId) => edgeById.get(edgeId) ?? [])
}
