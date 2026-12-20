import {
  UNIVERSAL_COMMENT_INDEX,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_RELATION_NAME_INDEX,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import { listEdgesBySideIn } from '../edgeIndexTx'
import type { UniversalEdge, UniversalNode } from '../types'
import { getEntityIn } from '../universalTx'
import { appendUniqueId, checkIsUIMReference } from '../utils'
import { checkIsRelationEdge } from './universalRelationTx'

const ReferenceIndexNames = [UNIVERSAL_RELATION_NAME_INDEX, UNIVERSAL_COMMENT_INDEX]
const ReferencePropKeys = ['relationName', 'comment']

export async function listRelationIdsOfIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<string[]> {
  const edges = await listRelationEdgesOfIn(transaction, nodeId)
  return edges.map((edge) => edge.id)
}

export async function listRelationEdgesOfIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<UniversalEdge[]> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const found = await Promise.all([
    listEdgesBySideIn(transaction, nodeId, 'from'),
    listEdgesBySideIn(transaction, nodeId, 'to'),
    ...ReferenceIndexNames.map((indexName) =>
      awaitRequest<UniversalEdge[]>(store.index(indexName).getAll(nodeId)),
    ),
  ])
  const edgeById = new Map(found.flat().map((edge) => [edge.id, edge]))
  return Array.from(edgeById.values()).filter(checkIsRelationEdge)
}

export async function findDuplicateNamedAssociationIdIn(
  transaction: IDBTransaction,
  from: string,
  to: string,
  relationName: string,
  excludeRelationId?: string,
): Promise<string | null> {
  const edges = await listEdgesBySideIn(transaction, from, 'from')
  const duplicated = edges.find(
    (edge) =>
      edge.id !== excludeRelationId &&
      checkIsRelationEdge(edge) &&
      checkIsSameAssociation(edge, to, relationName),
  )
  return duplicated?.id ?? null
}

export async function replaceReferencesIn(
  transaction: IDBTransaction,
  fromId: string,
  toId: string,
): Promise<void> {
  if (fromId === toId) {
    return
  }
  const [source, target, edges] = await Promise.all([
    getEntityIn(transaction, fromId),
    getEntityIn(transaction, toId),
    listRelationEdgesOfIn(transaction, fromId),
  ])
  if (!edges.length) {
    return
  }
  if (!target) {
    throw new Error(`존재하지 않는 개체: ${toId}`)
  }
  const movedOutlets = edges.filter((edge) => edge.from === fromId).map((edge) => edge.id)
  const movedInlets = edges.filter((edge) => edge.to === fromId).map((edge) => edge.id)
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  if (movedOutlets.length || movedInlets.length) {
    if (target.type !== 'node') {
      throw new Error(`존재하지 않는 정점: ${toId}`)
    }
    store.put(attachEdges(target, movedOutlets, movedInlets))
    if (source?.type === 'node') {
      store.put(detachEdges(source, movedOutlets, movedInlets))
    }
  }
  edges.forEach((edge) => store.put(replaceEdgeReferences(edge, fromId, toId)))
}

function replaceEdgeReferences(
  edge: UniversalEdge,
  fromId: string,
  toId: string,
): UniversalEdge {
  const props = { ...edge.props }
  for (const key of ReferencePropKeys) {
    const reference = props[key]
    if (checkIsUIMReference(reference) && reference.id === fromId) {
      props[key] = { id: toId }
    }
  }
  return {
    ...edge,
    from: edge.from === fromId ? toId : edge.from,
    to: edge.to === fromId ? toId : edge.to,
    props,
  }
}

function attachEdges(node: UniversalNode, outlets: string[], inlets: string[]): UniversalNode {
  return {
    ...node,
    outlets: outlets.reduce(appendUniqueId, node.outlets),
    inlets: inlets.reduce(appendUniqueId, node.inlets),
  }
}

function detachEdges(node: UniversalNode, outlets: string[], inlets: string[]): UniversalNode {
  return {
    ...node,
    outlets: node.outlets.filter((edgeId) => !outlets.includes(edgeId)),
    inlets: node.inlets.filter((edgeId) => !inlets.includes(edgeId)),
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
