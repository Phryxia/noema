import type { UniversalNode } from '../types'
import { deleteEdgeIn, deleteNodeIn, removePropsIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'
import { getNodeIn, getReferencedNodeIn, getTrieParentIn, walkToTrieNodeIn } from './trieTx'

export interface UniversalLexis {
  wordId: string
  value: string
}

interface TrieVisit {
  trieNodeId: string
  value: string
}

export async function listWordsByPrefixIn(
  transaction: IDBTransaction,
  prefix: string,
  n: number,
): Promise<UniversalLexis[]> {
  const prefixNode = await walkToTrieNodeIn(transaction, prefix)
  if (!prefixNode) {
    return []
  }
  const result: UniversalLexis[] = []
  const stack: TrieVisit[] = [{ trieNodeId: prefixNode.id, value: prefix }]
  while (stack.length && result.length < n) {
    const { trieNodeId, value } = stack.pop()!
    const node = await getNodeIn(transaction, trieNodeId)
    if (!node) {
      continue
    }
    const word = node.props.word
    if (checkIsUIMReference(word)) {
      result.push({ wordId: word.id, value })
    }
    const children = await listTrieChildrenIn(transaction, node)
    children
      .sort(([a], [b]) => b.localeCompare(a))
      .forEach(([char, childId]) => stack.push({ trieNodeId: childId, value: value + char }))
  }
  return result
}

export async function pruneTrieIn(
  transaction: IDBTransaction,
  trieNodeId: string,
): Promise<void> {
  let current = await getNodeIn(transaction, trieNodeId)
  while (current && checkIsPrunable(current)) {
    const parent = await getTrieParentIn(transaction, current)
    if (!parent) {
      return
    }
    await detachTrieChildIn(transaction, parent, current)
    current = await getNodeIn(transaction, parent.id)
  }
}

async function listTrieChildrenIn(
  transaction: IDBTransaction,
  node: UniversalNode,
): Promise<[string, string][]> {
  const children = await getReferencedNodeIn(transaction, node, 'children')
  if (!children) {
    return []
  }
  const result: [string, string][] = []
  for (const [key, value] of Object.entries(children.props)) {
    if (Array.from(key).length === 1 && checkIsUIMReference(value)) {
      result.push([key, value.id])
    }
  }
  return result
}

function checkIsPrunable(node: UniversalNode): boolean {
  return !node.outlets.length && !checkIsUIMReference(node.props.word)
}

async function detachTrieChildIn(
  transaction: IDBTransaction,
  parent: UniversalNode,
  child: UniversalNode,
): Promise<void> {
  const ownChildren = child.props.children
  if (checkIsUIMReference(ownChildren)) {
    await deleteNodeIn(transaction, ownChildren.id)
  }
  const siblings = parent.props.children
  if (checkIsUIMReference(siblings)) {
    await removePropsIn(transaction, siblings.id, [String(child.props.value)])
  }
  for (const edgeId of child.inlets) {
    await deleteEdgeIn(transaction, edgeId)
  }
  await deleteNodeIn(transaction, child.id)

  const parentAfter = await getNodeIn(transaction, parent.id)
  if (parentAfter?.outlets.length || !checkIsUIMReference(siblings)) {
    return
  }
  await deleteNodeIn(transaction, siblings.id)
  await removePropsIn(transaction, parent.id, ['children'])
}
