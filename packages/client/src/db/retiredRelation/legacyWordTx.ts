import { RECENT_WORDS_STORE, WORD_META_STORE, WORD_NODES_STORE } from '../consts'
import { awaitRequest } from '../utils'

const LEGACY_ROOT_NODE_ID = 0
const LEGACY_RECENT_WORDS_SIZE = 10

interface LegacyTrieNode {
  nodeId: number
  parentNodeId?: number
  value: string
  children: Record<string, number>
  createdAt?: Date
}

export interface LegacyAddedWord {
  nodeId: number
  isCreated: boolean
}

export async function addLegacyWord(
  transaction: IDBTransaction,
  value: string,
  createdAt: Date,
): Promise<LegacyAddedWord> {
  if (!value) {
    throw new Error('빈 문자열은 단어가 될 수 없다')
  }
  const node = await insertLegacyWordPath(transaction, value)
  if (node.createdAt) {
    return { nodeId: node.nodeId, isCreated: false }
  }
  const metaStore = transaction.objectStore(WORD_META_STORE)
  transaction.objectStore(WORD_NODES_STORE).put({ ...node, createdAt })
  const wordSize = await awaitRequest<number>(metaStore.get('wordSize'))
  metaStore.put(wordSize + 1, 'wordSize')

  const recentStore = transaction.objectStore(RECENT_WORDS_STORE)
  const next = await awaitRequest<number>(recentStore.get('next'))
  recentStore.put({ nodeId: node.nodeId, value, createdAt }, next)
  recentStore.put((next + 1) % LEGACY_RECENT_WORDS_SIZE, 'next')
  return { nodeId: node.nodeId, isCreated: true }
}

async function insertLegacyWordPath(
  transaction: IDBTransaction,
  value: string,
): Promise<LegacyTrieNode> {
  const metaStore = transaction.objectStore(WORD_META_STORE)
  const nodeStore = transaction.objectStore(WORD_NODES_STORE)

  let nextNodeId = await awaitRequest<number>(metaStore.get('nextNodeId'))
  let createdCount = 0
  let node = await awaitRequest<LegacyTrieNode>(nodeStore.get(LEGACY_ROOT_NODE_ID))

  for (const char of value) {
    const childNodeId = node.children[char]
    if (childNodeId !== undefined) {
      node = await awaitRequest<LegacyTrieNode>(nodeStore.get(childNodeId))
      continue
    }
    const child: LegacyTrieNode = {
      nodeId: nextNodeId,
      parentNodeId: node.nodeId,
      value: char,
      children: {},
    }
    nextNodeId += 1
    createdCount += 1
    node.children[char] = child.nodeId
    nodeStore.put(node)
    nodeStore.put(child)
    node = child
  }

  if (createdCount) {
    metaStore.put(nextNodeId, 'nextNodeId')
    const trieNodeSize = await awaitRequest<number>(metaStore.get('trieNodeSize'))
    metaStore.put(trieNodeSize + createdCount, 'trieNodeSize')
  }
  return node
}
