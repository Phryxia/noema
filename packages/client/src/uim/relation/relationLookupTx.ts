import {
  UNIVERSAL_COMMENT_INDEX,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_RELATION_NAME_INDEX,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalEdge } from '../types'
import { getEntityIn, rewireEdgeIn, setPropsIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'
import { getRelationEdgeIn } from './universalRelationTx'

const ReferenceIndexNames = [UNIVERSAL_RELATION_NAME_INDEX, UNIVERSAL_COMMENT_INDEX]

export async function listRelationIdsOfIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<string[]> {
  const relationIds = new Set<string>()
  const node = await getEntityIn(transaction, nodeId)
  const edgeIds = node?.type === 'node' ? [...node.outlets, ...node.inlets] : []
  for (const edgeId of edgeIds) {
    if (await getRelationEdgeIn(transaction, edgeId)) {
      relationIds.add(edgeId)
    }
  }
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  for (const indexName of ReferenceIndexNames) {
    const keys = await awaitRequest(store.index(indexName).getAllKeys(nodeId))
    keys.forEach((key) => relationIds.add(String(key)))
  }
  return [...relationIds]
}

export async function findDuplicateNamedAssociationIdIn(
  transaction: IDBTransaction,
  from: string,
  to: string,
  relationName: string,
  excludeRelationId?: string,
): Promise<string | null> {
  const node = await getEntityIn(transaction, from)
  const edgeIds = node?.type === 'node' ? node.outlets : []
  for (const edgeId of edgeIds) {
    const edge = await getRelationEdgeIn(transaction, edgeId)
    if (
      edge &&
      edgeId !== excludeRelationId &&
      checkIsSameAssociation(edge, to, relationName)
    ) {
      return edgeId
    }
  }
  return null
}

export async function replaceReferencesIn(
  transaction: IDBTransaction,
  fromId: string,
  toId: string,
): Promise<void> {
  for (const relationId of await listRelationIdsOfIn(transaction, fromId)) {
    const edge = await getRelationEdgeIn(transaction, relationId)
    if (!edge) {
      continue
    }
    if (edge.from === fromId || edge.to === fromId) {
      await rewireEdgeIn(
        transaction,
        relationId,
        edge.from === fromId ? toId : edge.from,
        edge.to === fromId ? toId : edge.to,
      )
    }
    for (const key of ['relationName', 'comment']) {
      const reference = edge.props[key]
      if (checkIsUIMReference(reference) && reference.id === fromId) {
        await setPropsIn(transaction, relationId, { [key]: { id: toId } })
      }
    }
  }
}

function checkIsSameAssociation(
  edge: UniversalEdge,
  to: string,
  relationName: string,
): boolean {
  const name = edge.props.relationName
  return (
    edge.props.type === 'NamedAssociation' &&
    edge.to === to &&
    checkIsUIMReference(name) &&
    name.id === relationName
  )
}
