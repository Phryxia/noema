import type { UIMProps, UniversalEdge, UniversalEntity, UniversalNode } from '../types'
import { checkIsUIMReference, createEntityId } from '../utils'
import { TRIE_NODE_CHILDREN_TYPE, TRIE_NODE_TYPE } from '../word/consts'

export interface MemoryGraph {
  entities: Map<string, UniversalEntity>
  dirtyIds: Set<string>
  rootId?: string
}

export function createMemoryGraph(entities: UniversalEntity[], rootId?: string): MemoryGraph {
  return {
    entities: new Map(entities.map((entity) => [entity.id, entity])),
    dirtyIds: new Set(),
    rootId,
  }
}

export function getMemoryNode(graph: MemoryGraph, id: string): UniversalNode | undefined {
  const entity = graph.entities.get(id)
  return entity?.type === 'node' ? entity : undefined
}

export function addMemoryNode(graph: MemoryGraph, props: UIMProps, id?: string): UniversalNode {
  const node: UniversalNode = {
    id: id ?? createFreeId(graph),
    type: 'node',
    props,
    inlets: [],
    outlets: [],
  }
  graph.entities.set(node.id, node)
  graph.dirtyIds.add(node.id)
  return node
}

export function addMemoryEdge(
  graph: MemoryGraph,
  from: UniversalNode,
  to: UniversalNode,
  props: UIMProps,
): UniversalEdge {
  const edge: UniversalEdge = {
    id: createFreeId(graph),
    type: 'edge',
    from: from.id,
    to: to.id,
    props,
  }
  graph.entities.set(edge.id, edge)
  from.outlets.push(edge.id)
  to.inlets.push(edge.id)
  graph.dirtyIds.add(edge.id).add(from.id).add(to.id)
  return edge
}

export function setMemoryProps(
  graph: MemoryGraph,
  entity: UniversalEntity,
  props: UIMProps,
): void {
  Object.assign(entity.props, props)
  graph.dirtyIds.add(entity.id)
}

export function removeMemoryEntity(graph: MemoryGraph, id: string): void {
  graph.entities.delete(id)
  graph.dirtyIds.delete(id)
}

export function addMemoryWord(graph: MemoryGraph, value: string, createdAt: Date): string {
  let trieNode = ensureTrieRoot(graph)
  for (const char of value) {
    trieNode = getTrieChild(graph, trieNode, char) ?? addTrieChild(graph, trieNode, char)
  }
  const existing = trieNode.props.word
  if (checkIsUIMReference(existing)) {
    return existing.id
  }
  const word = addMemoryNode(graph, {
    isWord: true,
    value,
    trieNode: { id: trieNode.id },
    wordCreatedAt: createdAt.toISOString(),
  })
  setMemoryProps(graph, trieNode, { word: { id: word.id } })
  return word.id
}

function createFreeId(graph: MemoryGraph): string {
  let id = createEntityId()
  while (graph.entities.has(id)) {
    id = createEntityId()
  }
  return id
}

function ensureTrieRoot(graph: MemoryGraph): UniversalNode {
  const root = graph.rootId === undefined ? undefined : getMemoryNode(graph, graph.rootId)
  if (root) {
    return root
  }
  const created = addMemoryNode(graph, { type: TRIE_NODE_TYPE, value: '' })
  graph.rootId = created.id
  return created
}

function getReferencedNode(
  graph: MemoryGraph,
  node: UniversalNode,
  key: string,
): UniversalNode | undefined {
  const reference = node.props[key]
  return checkIsUIMReference(reference) ? getMemoryNode(graph, reference.id) : undefined
}

function getTrieChild(
  graph: MemoryGraph,
  node: UniversalNode,
  char: string,
): UniversalNode | undefined {
  const children = getReferencedNode(graph, node, 'children')
  return children && getReferencedNode(graph, children, char)
}

function addTrieChild(graph: MemoryGraph, parent: UniversalNode, char: string): UniversalNode {
  const child = addMemoryNode(graph, { type: TRIE_NODE_TYPE, value: char })
  addMemoryEdge(graph, parent, child, {})
  setMemoryProps(graph, ensureTrieChildren(graph, parent), { [char]: { id: child.id } })
  return child
}

function ensureTrieChildren(graph: MemoryGraph, owner: UniversalNode): UniversalNode {
  const existing = getReferencedNode(graph, owner, 'children')
  if (existing) {
    return existing
  }
  const children = addMemoryNode(graph, {
    type: TRIE_NODE_CHILDREN_TYPE,
    ownerTrieNode: { id: owner.id },
  })
  setMemoryProps(graph, owner, { children: { id: children.id } })
  return children
}
