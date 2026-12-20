import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { awaitRequest } from '../db/utils'
import type {
  NewUniversalEdge,
  UIMKeyType,
  UIMProps,
  UniversalEdge,
  UniversalEntity,
  UniversalNode,
} from './types'
import {
  appendUniqueId,
  createEntityId,
  collectReferenceIds,
  findInvalidPropKey,
  omitKeys,
  omitReferencesTo,
} from './utils'

export function getEntityIn(
  transaction: IDBTransaction,
  id: string,
): Promise<UniversalEntity | undefined> {
  return awaitRequest<UniversalEntity | undefined>(
    transaction.objectStore(UNIVERSAL_ENTITIES_STORE).get(id),
  )
}

export async function addNodeIn(
  transaction: IDBTransaction,
  props: UIMProps,
): Promise<UniversalNode> {
  await assertPropsIn(transaction, props)
  const node: UniversalNode = {
    id: createEntityId(),
    type: 'node',
    props,
    inlets: [],
    outlets: [],
  }
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).add(node)
  return node
}

export async function addEdgeIn(
  transaction: IDBTransaction,
  { from, to, props }: NewUniversalEdge,
): Promise<UniversalEdge> {
  const [fromNode, toNode] = await Promise.all([
    requireNodeIn(transaction, from),
    requireNodeIn(transaction, to),
    assertPropsIn(transaction, props),
  ])
  const edge: UniversalEdge = { id: createEntityId(), type: 'edge', from, to, props }
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  store.add(edge)
  if (from === to) {
    store.put({
      ...fromNode,
      outlets: appendUniqueId(fromNode.outlets, edge.id),
      inlets: appendUniqueId(fromNode.inlets, edge.id),
    })
    return edge
  }
  store.put({ ...fromNode, outlets: appendUniqueId(fromNode.outlets, edge.id) })
  store.put({ ...toNode, inlets: appendUniqueId(toNode.inlets, edge.id) })
  return edge
}

export async function setPropsIn(
  transaction: IDBTransaction,
  id: string,
  props: UIMProps,
): Promise<UniversalEntity> {
  const entity = await requireEntityIn(transaction, id)
  await assertPropsIn(transaction, props)
  const updated: UniversalEntity = { ...entity, props: { ...entity.props, ...props } }
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).put(updated)
  return updated
}

export async function removePropsIn(
  transaction: IDBTransaction,
  id: string,
  keys: UIMKeyType[],
): Promise<UniversalEntity> {
  const entity = await requireEntityIn(transaction, id)
  const updated: UniversalEntity = { ...entity, props: omitKeys(entity.props, keys) }
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).put(updated)
  return updated
}

export async function deleteEdgeIn(transaction: IDBTransaction, id: string): Promise<void> {
  const edge = await getEntityIn(transaction, id)
  if (edge?.type !== 'edge') {
    throw new Error(`존재하지 않는 간선: ${id}`)
  }
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  for (const nodeId of new Set([edge.from, edge.to])) {
    const node = await getEntityIn(transaction, nodeId)
    if (node?.type !== 'node') {
      continue
    }
    store.put({
      ...node,
      inlets: node.inlets.filter((edgeId) => edgeId !== id),
      outlets: node.outlets.filter((edgeId) => edgeId !== id),
      props: omitReferencesTo(node.props, id),
    })
  }
  store.delete(id)
}

export async function rewireEdgeIn(
  transaction: IDBTransaction,
  id: string,
  from: string,
  to: string,
): Promise<UniversalEdge> {
  const edge = await getEntityIn(transaction, id)
  if (edge?.type !== 'edge') {
    throw new Error(`존재하지 않는 간선: ${id}`)
  }
  if (from !== edge.from) {
    await requireNodeIn(transaction, from)
  }
  if (to !== edge.to) {
    await requireNodeIn(transaction, to)
  }
  await updateNodeIn(transaction, edge.from, (node) => ({
    ...node,
    outlets: node.outlets.filter((edgeId) => edgeId !== id),
  }))
  await updateNodeIn(transaction, edge.to, (node) => ({
    ...node,
    inlets: node.inlets.filter((edgeId) => edgeId !== id),
  }))
  await updateNodeIn(transaction, from, (node) => ({
    ...node,
    outlets: appendUniqueId(node.outlets, id),
  }))
  await updateNodeIn(transaction, to, (node) => ({
    ...node,
    inlets: appendUniqueId(node.inlets, id),
  }))
  const updated: UniversalEdge = { ...edge, from, to }
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).put(updated)
  return updated
}

export async function deleteNodeIn(transaction: IDBTransaction, id: string): Promise<void> {
  await requireNodeIn(transaction, id)
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).delete(id)
}

async function updateNodeIn(
  transaction: IDBTransaction,
  id: string,
  update: (node: UniversalNode) => UniversalNode,
): Promise<void> {
  const node = await getEntityIn(transaction, id)
  if (node?.type !== 'node') {
    return
  }
  transaction.objectStore(UNIVERSAL_ENTITIES_STORE).put(update(node))
}

async function requireEntityIn(
  transaction: IDBTransaction,
  id: string,
): Promise<UniversalEntity> {
  const entity = await getEntityIn(transaction, id)
  if (!entity) {
    throw new Error(`존재하지 않는 개체: ${id}`)
  }
  return entity
}

async function requireNodeIn(transaction: IDBTransaction, id: string): Promise<UniversalNode> {
  const node = await getEntityIn(transaction, id)
  if (node?.type !== 'node') {
    throw new Error(`존재하지 않는 정점: ${id}`)
  }
  return node
}

async function assertPropsIn(transaction: IDBTransaction, props: UIMProps): Promise<void> {
  const invalidKey = findInvalidPropKey(props)
  if (invalidKey !== null) {
    throw new Error(`속성에 담을 수 없는 값: ${invalidKey}`)
  }
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const referenceIds = collectReferenceIds(props)
  const counts = await Promise.all(referenceIds.map((id) => awaitRequest(store.count(id))))
  const missingId = referenceIds.find((_referenceId, index) => !counts[index])
  if (missingId !== undefined) {
    throw new Error(`존재하지 않는 개체를 가리키는 속성: ${missingId}`)
  }
}
