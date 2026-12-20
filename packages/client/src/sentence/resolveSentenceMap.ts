import { openNoemaDB } from '../db/openNoemaDB'
import { readSentenceIn, SentenceStoreNames } from './sentenceTx'

export async function resolveSentenceMap(sentenceIds: string[]): Promise<Map<string, string>> {
  if (!sentenceIds.length) {
    return new Map()
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(SentenceStoreNames)
  const sentences = await Promise.all(sentenceIds.map((id) => readSentenceIn(transaction, id)))
  return new Map(sentenceIds.map((id, index) => [id, sentences[index]?.value ?? '']))
}
