import { WORD_META_STORE } from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalNode } from '../types'
import { addEdgeIn, addNodeIn, getEntityIn, setPropsIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'
import { TRIE_NODE_CHILDREN_TYPE, TRIE_NODE_TYPE, WORD_TRIE_ROOT_ID_KEY } from './consts'

export async function getNodeIn(
  transaction: IDBTransaction,
  id: string,
): Promise<UniversalNode | undefined> {
  const entity = await getEntityIn(transaction, id)
  return entity?.type === 'node' ? entity : undefined
}

export async function getReferencedNodeIn(
  transaction: IDBTransaction,
  node: UniversalNode,
  key: string,
): Promise<UniversalNode | undefined> {
  const reference = node.props[key]
  if (!checkIsUIMReference(reference)) {
    return undefined
  }
  return getNodeIn(transaction, reference.id)
}

export async function getTrieParentIn(
  transaction: IDBTransaction,
  node: UniversalNode,
): Promise<UniversalNode | undefined> {
  if (!node.inlets.length) {
    return undefined
  }
  const parentEdge = await getEntityIn(transaction, node.inlets[0])
  if (parentEdge?.type !== 'edge') {
    return undefined
  }
  return getNodeIn(transaction, parentEdge.from)
}

export async function getTrieRootIn(
  transaction: IDBTransaction,
): Promise<UniversalNode | undefined> {
  const rootId = await awaitRequest<string | undefined>(
    transaction.objectStore(WORD_META_STORE).get(WORD_TRIE_ROOT_ID_KEY),
  )
  if (rootId === undefined) {
    return undefined
  }
  return getNodeIn(transaction, rootId)
}

export async function walkToTrieNodeIn(
  transaction: IDBTransaction,
  path: string,
): Promise<UniversalNode | undefined> {
  let node = await getTrieRootIn(transaction)
  for (const char of path) {
    if (!node) {
      return undefined
    }
    node = await getTrieChildIn(transaction, node, char)
  }
  return node
}

export async function insertTriePathIn(
  transaction: IDBTransaction,
  path: string,
): Promise<UniversalNode> {
  let node = await ensureTrieRootIn(transaction)
  for (const char of path) {
    const child = await getTrieChildIn(transaction, node, char)
    node = child ?? (await addTrieChildIn(transaction, node.id, char))
  }
  return node
}

async function ensureTrieRootIn(transaction: IDBTransaction): Promise<UniversalNode> {
  const root = await getTrieRootIn(transaction)
  if (root) {
    return root
  }
  const created = await addNodeIn(transaction, { type: TRIE_NODE_TYPE, value: '' })
  transaction.objectStore(WORD_META_STORE).put(created.id, WORD_TRIE_ROOT_ID_KEY)
  return created
}

async function getTrieChildIn(
  transaction: IDBTransaction,
  node: UniversalNode,
  char: string,
): Promise<UniversalNode | undefined> {
  const children = await getReferencedNodeIn(transaction, node, 'children')
  if (!children) {
    return undefined
  }
  return getReferencedNodeIn(transaction, children, char)
}

async function addTrieChildIn(
  transaction: IDBTransaction,
  parentId: string,
  char: string,
): Promise<UniversalNode> {
  const child = await addNodeIn(transaction, { type: TRIE_NODE_TYPE, value: char })
  await addEdgeIn(transaction, { from: parentId, to: child.id, props: {} })
  const childrenId = await ensureTrieChildrenIn(transaction, parentId)
  await setPropsIn(transaction, childrenId, { [char]: { id: child.id } })
  const stored = await getNodeIn(transaction, child.id)
  if (!stored) {
    throw new Error(`방금 만든 Trie 정점을 읽을 수 없다: ${child.id}`)
  }
  return stored
}

async function ensureTrieChildrenIn(
  transaction: IDBTransaction,
  ownerId: string,
): Promise<string> {
  const owner = await getNodeIn(transaction, ownerId)
  if (!owner) {
    throw new Error(`존재하지 않는 Trie 정점: ${ownerId}`)
  }
  const reference = owner.props.children
  if (checkIsUIMReference(reference)) {
    return reference.id
  }
  const children = await addNodeIn(transaction, {
    type: TRIE_NODE_CHILDREN_TYPE,
    ownerTrieNode: { id: ownerId },
  })
  await setPropsIn(transaction, ownerId, { children: { id: children.id } })
  return children.id
}
