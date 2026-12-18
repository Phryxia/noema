import { replaceReferencesIn } from '../relation/relationLookupTx'
import type { AddedUniversalWord } from './universalWordTx'
import { addUniversalWordIn, deleteUniversalWordIn } from './universalWordTx'

export async function mergeUniversalWordIn(
  transaction: IDBTransaction,
  wordId: string,
  replacementValue: string,
  now: Date,
): Promise<AddedUniversalWord> {
  const replacement = await addUniversalWordIn(transaction, replacementValue, now)
  if (replacement.wordId === wordId) {
    throw new Error('삭제할 단어 자신으로는 대체할 수 없다')
  }
  await replaceReferencesIn(transaction, wordId, replacement.wordId)
  if (!(await deleteUniversalWordIn(transaction, wordId))) {
    throw new Error(`존재하지 않는 단어: ${wordId}`)
  }
  return replacement
}
