import { getEntityIn } from '../universalTx'
import type { UniversalRelation, UniversalRelationType } from './types'
import { readUniversalRelationIn } from './universalRelationTx'

export type RelationSide = 'from' | 'to'

export async function listRelationsBySideIn(
  transaction: IDBTransaction,
  nodeId: string,
  side: RelationSide,
  type: UniversalRelationType,
): Promise<UniversalRelation[]> {
  const node = await getEntityIn(transaction, nodeId)
  if (node?.type !== 'node') {
    return []
  }
  const edgeIds = side === 'from' ? node.outlets : node.inlets
  const relations = await Promise.all(
    edgeIds.map((edgeId) => readUniversalRelationIn(transaction, edgeId)),
  )
  return relations.filter((relation): relation is UniversalRelation => relation?.type === type)
}
