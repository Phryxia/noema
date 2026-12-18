import { WORD_META_STORE, WORD_NODES_STORE } from '../db/consts'
import { ROOT_NODE_ID } from '../word/consts'
import type { BackupEntry } from './types'

interface BackupTrieNode {
  nodeId: number
  parentNodeId?: number
  value: string
  children: Record<string, number>
  createdAt?: unknown
}

export function ensureBackupWord(
  stores: Record<string, BackupEntry[]>,
  word: string,
  createdAt: unknown,
): number {
  const nodes = new Map<number, BackupTrieNode>()
  for (const { value } of stores[WORD_NODES_STORE] ?? []) {
    if (checkIsTrieNode(value)) {
      nodes.set(value.nodeId, value)
    }
  }
  const meta = new Map((stores[WORD_META_STORE] ?? []).map(({ key, value }) => [key, value]))
  let nextNodeId = readCount(meta, 'nextNodeId')
  let createdCount = 0
  let node = nodes.get(ROOT_NODE_ID) ?? { nodeId: ROOT_NODE_ID, value: '', children: {} }
  nodes.set(node.nodeId, node)
  for (const char of word) {
    const existing = nodes.get(node.children[char])
    if (existing) {
      node = existing
      continue
    }
    const child: BackupTrieNode = {
      nodeId: Math.max(nextNodeId, 1),
      parentNodeId: node.nodeId,
      value: char,
      children: {},
    }
    nodes.set(node.nodeId, { ...node, children: { ...node.children, [char]: child.nodeId } })
    nodes.set(child.nodeId, child)
    nextNodeId = child.nodeId + 1
    createdCount += 1
    node = child
  }
  if (node.createdAt) {
    return node.nodeId
  }
  nodes.set(node.nodeId, { ...node, createdAt })
  meta.set('nextNodeId', Math.max(nextNodeId, 1))
  meta.set('trieNodeSize', readCount(meta, 'trieNodeSize') + createdCount)
  meta.set('wordSize', readCount(meta, 'wordSize') + 1)
  stores[WORD_NODES_STORE] = Array.from(nodes.values(), (value) => ({
    key: value.nodeId,
    value,
  }))
  stores[WORD_META_STORE] = Array.from(meta, ([key, value]) => ({ key, value }))
  return node.nodeId
}

function readCount(meta: Map<unknown, unknown>, key: string): number {
  const value = meta.get(key)
  return typeof value === 'number' ? value : 0
}

function checkIsTrieNode(value: unknown): value is BackupTrieNode {
  return (
    typeof value === 'object' &&
    value !== null &&
    'nodeId' in value &&
    typeof value.nodeId === 'number' &&
    'children' in value &&
    typeof value.children === 'object' &&
    value.children !== null
  )
}
