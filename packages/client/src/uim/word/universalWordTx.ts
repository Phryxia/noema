import { addNodeIn, getEntityIn, setPropsIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'
import { getNodeIn, getReferencedNodeIn, insertTriePathIn, walkToTrieNodeIn } from './trieTx'

export interface AddedUniversalWord {
  wordId: string
  isCreated: boolean
}

export async function addUniversalWordIn(
  transaction: IDBTransaction,
  value: string,
  createdAt: Date,
): Promise<AddedUniversalWord> {
  if (!value) {
    throw new Error('빈 문자열은 단어가 될 수 없다')
  }
  const trieNode = await insertTriePathIn(transaction, value)
  const existing = trieNode.props.word
  if (checkIsUIMReference(existing)) {
    return { wordId: existing.id, isCreated: false }
  }
  const word = await addNodeIn(transaction, {
    isWord: true,
    trieNode: { id: trieNode.id },
    wordCreatedAt: createdAt.toISOString(),
  })
  await setPropsIn(transaction, trieNode.id, { word: { id: word.id } })
  return { wordId: word.id, isCreated: true }
}

export async function findUniversalWordIdIn(
  transaction: IDBTransaction,
  value: string,
): Promise<string | null> {
  if (!value) {
    return null
  }
  const trieNode = await walkToTrieNodeIn(transaction, value)
  const reference = trieNode?.props.word
  return checkIsUIMReference(reference) ? reference.id : null
}

export async function restoreUniversalWordValueIn(
  transaction: IDBTransaction,
  wordId: string,
): Promise<string | null> {
  const word = await getNodeIn(transaction, wordId)
  if (!word || word.props.isWord !== true) {
    return null
  }
  let trieNode = await getReferencedNodeIn(transaction, word, 'trieNode')
  const chars: string[] = []
  while (trieNode?.inlets.length) {
    chars.push(String(trieNode.props.value))
    const parentEdge = await getEntityIn(transaction, trieNode.inlets[0])
    trieNode =
      parentEdge?.type === 'edge' ? await getNodeIn(transaction, parentEdge.from) : undefined
  }
  return chars.reverse().join('')
}
