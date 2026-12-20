import { RECENT_WORDS_STORE, UNIVERSAL_ENTITIES_STORE, WORD_META_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import type { BatchOutcome } from '../relation/batch/types'
import { recordCreation } from '../statistic/statistic.service'
import { addUniversalRelationIn } from '../uim/relation/universalRelationTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { getErrorMessage } from '../utils/getErrorMessage'
import { addWord } from '../word/wordTx'

const WordExtractionStoreNames = [WORD_META_STORE, UNIVERSAL_ENTITIES_STORE, RECENT_WORDS_STORE]

export interface WordExtractionResult {
  value: string
  outcome: BatchOutcome
}

interface ExtractionCounts {
  createdWords: number
  relations: number
}

export async function submitWordExtraction(
  sentenceId: string,
  values: string[],
): Promise<WordExtractionResult[]> {
  const words = Array.from(new Set(values.filter(Boolean)))
  if (!words.length) {
    throw new Error('추출할 단어가 없습니다')
  }
  const counts: ExtractionCounts = { createdWords: 0, relations: 0 }
  const results = await runWriteTransaction(WordExtractionStoreNames, (transaction) =>
    extractWordsIn(transaction, sentenceId, words, counts),
  )
  const db = await openNoemaDB()
  if (counts.createdWords) {
    recordCreation(db, 'wordCount', counts.createdWords)
  }
  recordCreation(db, 'relationCount', counts.relations)
  return results
}

async function extractWordsIn(
  transaction: IDBTransaction,
  sentenceId: string,
  words: string[],
  counts: ExtractionCounts,
): Promise<WordExtractionResult[]> {
  const createdAt = new Date()
  const results: WordExtractionResult[] = []
  for (const value of words) {
    try {
      const { nodeId, isCreated } = await addWord(transaction, value, createdAt)
      await addUniversalRelationIn(
        transaction,
        { type: 'SentenceToWord', from: sentenceId, to: nodeId },
        createdAt,
      )
      counts.relations += 1
      counts.createdWords += isCreated ? 1 : 0
      results.push({ value, outcome: { kind: isCreated ? 'success' : 'duplicate' } })
    } catch (error) {
      results.push({ value, outcome: { kind: 'failure', reason: getErrorMessage(error) } })
    }
  }
  return results
}
