import { UNIVERSAL_EDGE_TO_INDEX, UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import { createEntityReader } from '../entityReader'
import type { EntityReader } from '../entityReader'
import type { UniversalEdge } from '../types'
import { checkIsUIMReference } from '../utils'

type PathReader = (trieNodeId: string) => Promise<string>
type WordValueRestorer = (wordIds: string[]) => Promise<(string | null)[]>

export function restoreUniversalWordValuesIn(
  transaction: IDBTransaction,
  wordIds: string[],
): Promise<(string | null)[]> {
  return createWordValueRestorer(transaction)(wordIds)
}

export function createWordValueRestorer(transaction: IDBTransaction): WordValueRestorer {
  const read = createEntityReader(transaction)
  const readPath = createPathReader(transaction, read)
  return (wordIds) => Promise.all(wordIds.map((wordId) => restoreValue(read, readPath, wordId)))
}

async function restoreValue(
  read: EntityReader,
  readPath: PathReader,
  wordId: string,
): Promise<string | null> {
  const word = await read(wordId)
  if (word?.type !== 'node' || word.props.isWord !== true) {
    return null
  }
  const trieNode = word.props.trieNode
  return checkIsUIMReference(trieNode) ? readPath(trieNode.id) : ''
}

function createPathReader(transaction: IDBTransaction, read: EntityReader): PathReader {
  const inletIndex = transaction
    .objectStore(UNIVERSAL_ENTITIES_STORE)
    .index(UNIVERSAL_EDGE_TO_INDEX)

  const pending = new Map<string, Promise<string>>()

  function readPath(trieNodeId: string): Promise<string> {
    const cached = pending.get(trieNodeId)
    if (cached) {
      return cached
    }
    const reading = computePath(trieNodeId)
    pending.set(trieNodeId, reading)
    return reading
  }

  async function computePath(trieNodeId: string): Promise<string> {
    const [node, inletEdges] = await Promise.all([
      read(trieNodeId),
      awaitRequest<UniversalEdge[]>(inletIndex.getAll(trieNodeId)),
    ])
    if (node?.type !== 'node' || !node.inlets.length) {
      return ''
    }
    const parentEdge = inletEdges.find((edge) => edge.id === node.inlets[0])
    const parentPath = parentEdge ? await readPath(parentEdge.from) : ''
    return parentPath + String(node.props.value)
  }

  return readPath
}
