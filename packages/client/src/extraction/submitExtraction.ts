import { EXTRACT_SOURCE_PREFIX } from '../d2s/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { addSentences, SentenceStoreNames } from '../sentence/sentenceTx'
import { recordCreation } from '../statistic/statistic.service'
import { addUniversalRelationIn } from '../uim/relation/universalRelationTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'

export async function submitExtraction(documentId: string, values: string[]): Promise<number> {
  const sentences = values.filter((value) => value.trim())
  if (!sentences.length) {
    throw new Error('추출할 문장이 없습니다')
  }
  const createdAt = new Date()
  const source = `${EXTRACT_SOURCE_PREFIX}, did=${documentId}`
  const count = await runWriteTransaction(SentenceStoreNames, async (transaction) => {
    const sentenceIds = await addSentences(transaction, sentences, source, createdAt)
    for (const sentenceId of sentenceIds) {
      await addUniversalRelationIn(
        transaction,
        { type: 'DocumentToSentence', from: documentId, to: sentenceId },
        createdAt,
      )
    }
    return sentenceIds.length
  })
  const db = await openNoemaDB()
  recordCreation(db, 'sentenceCount', count)
  recordCreation(db, 'relationCount', count)
  return count
}
