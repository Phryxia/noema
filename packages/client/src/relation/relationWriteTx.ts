import {
  BI_RELATIONS_STORE,
  RECENT_SENTENCES_STORE,
  RECENT_WORDS_STORE,
  UNIVERSAL_ENTITIES_STORE,
  WORD_META_STORE,
} from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { addSentences } from '../sentence/sentenceTx'
import { recordCreation } from '../statistic/statistic.service'
import { addWord } from '../word/wordTx'
import type { TextWriterMode } from '../writer/types'
import type { WordOrSentence } from './types'

export const RelationWriteStoreNames = [
  WORD_META_STORE,
  UNIVERSAL_ENTITIES_STORE,
  RECENT_WORDS_STORE,
  RECENT_SENTENCES_STORE,
  BI_RELATIONS_STORE,
]

export interface WriteCounts {
  words: number
  sentenceIds: string[]
  relations: number
}

export function createWriteCounts(): WriteCounts {
  return { words: 0, sentenceIds: [], relations: 0 }
}

export async function addWordsIn(
  transaction: IDBTransaction,
  values: string[],
  counts: WriteCounts,
): Promise<string[]> {
  const wordIds: string[] = []
  for (const value of values) {
    const { nodeId, isCreated } = await addWord(transaction, value, new Date())
    counts.words += isCreated ? 1 : 0
    wordIds.push(nodeId)
  }
  return wordIds
}

export async function createTargetIn(
  transaction: IDBTransaction,
  mode: TextWriterMode,
  text: string,
  source: string,
  counts: WriteCounts,
): Promise<WordOrSentence | null> {
  if (!text) {
    return null
  }
  if (mode === '단어') {
    const [id] = await addWordsIn(transaction, [text], counts)
    return { type: 'word', id }
  }
  const [id] = await addSentences(transaction, [text], source, new Date())
  counts.sentenceIds.push(id)
  return { type: 'sentence', id }
}

export async function recordWriteCounts(counts: WriteCounts): Promise<void> {
  const db = await openNoemaDB()
  if (counts.words) {
    recordCreation(db, 'wordCount', counts.words)
  }
  if (counts.sentenceIds.length) {
    recordCreation(db, 'sentenceCount', counts.sentenceIds.length)
  }
  if (counts.relations) {
    recordCreation(db, 'relationCount', counts.relations)
  }
}
