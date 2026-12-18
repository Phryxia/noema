import type { UniversalNode } from '../types'
import { addNodeIn, deleteNodeIn, removePropsIn, setPropsIn } from '../universalTx'
import { checkIsUIMReference } from '../utils'
import {
  getNodeIn,
  getReferencedNodeIn,
  getTrieParentIn,
  insertTriePathIn,
  walkToTrieNodeIn,
} from './trieTx'
import { pruneTrieIn } from './trieWalkTx'

export interface AddedUniversalWord {
  wordId: string
  isCreated: boolean
}

export interface RenamedUniversalWord {
  isRenamed: boolean
  occupantWordId: string | null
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
  const word = await getWordNodeIn(transaction, wordId)
  if (!word) {
    return null
  }
  let trieNode = await getReferencedNodeIn(transaction, word, 'trieNode')
  const chars: string[] = []
  while (trieNode?.inlets.length) {
    chars.push(String(trieNode.props.value))
    trieNode = await getTrieParentIn(transaction, trieNode)
  }
  return chars.reverse().join('')
}

export async function deleteUniversalWordIn(
  transaction: IDBTransaction,
  wordId: string,
): Promise<boolean> {
  const word = await getWordNodeIn(transaction, wordId)
  if (!word) {
    return false
  }
  const trieNode = word.props.trieNode
  await deleteNodeIn(transaction, wordId)
  if (checkIsUIMReference(trieNode)) {
    await removePropsIn(transaction, trieNode.id, ['word'])
    await pruneTrieIn(transaction, trieNode.id)
  }
  return true
}

export async function renameUniversalWordIn(
  transaction: IDBTransaction,
  wordId: string,
  value: string,
  modifiedAt: Date,
): Promise<RenamedUniversalWord> {
  if (!value) {
    throw new Error('빈 문자열은 단어가 될 수 없다')
  }
  const word = await getWordNodeIn(transaction, wordId)
  const oldTrieNode = word?.props.trieNode
  if (!checkIsUIMReference(oldTrieNode)) {
    throw new Error(`단어 정점이 아니다: ${wordId}`)
  }
  const occupantWordId = await findUniversalWordIdIn(transaction, value)
  if (occupantWordId !== null) {
    return {
      isRenamed: false,
      occupantWordId: occupantWordId === wordId ? null : occupantWordId,
    }
  }
  const newTrieNode = await insertTriePathIn(transaction, value)
  await setPropsIn(transaction, newTrieNode.id, { word: { id: wordId } })
  await setPropsIn(transaction, wordId, {
    trieNode: { id: newTrieNode.id },
    modifiedAt: modifiedAt.toISOString(),
  })
  await removePropsIn(transaction, oldTrieNode.id, ['word'])
  await pruneTrieIn(transaction, oldTrieNode.id)
  return { isRenamed: true, occupantWordId: null }
}

async function getWordNodeIn(
  transaction: IDBTransaction,
  wordId: string,
): Promise<UniversalNode | undefined> {
  const word = await getNodeIn(transaction, wordId)
  return word?.props.isWord === true ? word : undefined
}
