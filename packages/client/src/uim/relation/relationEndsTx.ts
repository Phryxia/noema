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
  const relations: UniversalRelation[] = []
  for (const edgeId of side === 'from' ? node.outlets : node.inlets) {
    const relation = await readUniversalRelationIn(transaction, edgeId)
    if (relation?.type === type) {
      relations.push(relation)
    }
  }
  return relations
}
