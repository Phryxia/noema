import { createEntityReader } from '../entityReader'
import type { EntityReader } from '../entityReader'
import { checkIsUIMReference } from '../utils'

type PathReader = (trieNodeId: string) => Promise<string>

export function restoreUniversalWordValuesIn(
  transaction: IDBTransaction,
  wordIds: string[],
): Promise<(string | null)[]> {
  const read = createEntityReader(transaction)
  const readPath = createPathReader(read)
  return Promise.all(wordIds.map((wordId) => restoreValue(read, readPath, wordId)))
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

function createPathReader(read: EntityReader): PathReader {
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
    const node = await read(trieNodeId)
    if (node?.type !== 'node' || !node.inlets.length) {
      return ''
    }
    const parentEdge = await read(node.inlets[0])
    const parentPath = parentEdge?.type === 'edge' ? await readPath(parentEdge.from) : ''
    return parentPath + String(node.props.value)
  }

  return readPath
}
