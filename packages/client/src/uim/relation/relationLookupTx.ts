import {
  UNIVERSAL_COMMENT_INDEX,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_RELATION_NAME_INDEX,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalEdge, UniversalNode } from '../types'
import { getEntityIn } from '../universalTx'
import { appendUniqueId, checkIsUIMReference } from '../utils'
import { getRelationEdgeIn } from './universalRelationTx'

const ReferenceIndexNames = [UNIVERSAL_RELATION_NAME_INDEX, UNIVERSAL_COMMENT_INDEX]
const ReferencePropKeys = ['relationName', 'comment']

export async function listRelationIdsOfIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<string[]> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const [endRelationIds, ...referenceKeys] = await Promise.all([
    listEndRelationIdsIn(transaction, nodeId),
    ...ReferenceIndexNames.map((indexName) =>
      awaitRequest(store.index(indexName).getAllKeys(nodeId)),
    ),
  ])
  return Array.from(new Set(endRelationIds.concat(referenceKeys.flat().map(String))))
}

async function listEndRelationIdsIn(
  transaction: IDBTransaction,
  nodeId: string,
): Promise<string[]> {
  const node = await getEntityIn(transaction, nodeId)
  const edgeIds = node?.type === 'node' ? node.outlets.concat(node.inlets) : []
  const edges = await Promise.all(
    edgeIds.map((edgeId) => getRelationEdgeIn(transaction, edgeId)),
  )
  return edgeIds.filter((_edgeId, index) => !!edges[index])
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
  const edges = await Promise.all(
    edgeIds.map((edgeId) => getRelationEdgeIn(transaction, edgeId)),
  )
  const duplicated = edges.find(
    (edge) =>
      edge && edge.id !== excludeRelationId && checkIsSameAssociation(edge, to, relationName),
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
  const relationIds = await listRelationIdsOfIn(transaction, fromId)
  const [source, target, ...found] = await Promise.all([
    getEntityIn(transaction, fromId),
    getEntityIn(transaction, toId),
    ...relationIds.map((relationId) => getRelationEdgeIn(transaction, relationId)),
  ])
  const edges = found.filter((edge) => !!edge)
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
