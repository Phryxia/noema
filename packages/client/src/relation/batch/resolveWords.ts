import { openNoemaDB } from '../../db/openNoemaDB'
import type { ResolvedWord } from '../../qna/types'
import { recordCreation } from '../../statistic/statistic.service'
import { runWriteTransaction } from '../../uim/runWriteTransaction'
import { WordStoreNames } from '../../word/consts'
import { addWord } from '../../word/wordTx'
import type { AddedWord } from '../../word/wordTx'

export interface ResolvedWordSet {
  wordByValue: Map<string, ResolvedWord>
  newWords: string[]
}

export async function resolveWords(lists: string[][]): Promise<ResolvedWord[][]> {
  const { wordByValue } = await resolveWordSet(lists.flat())
  return lists.map((list) => list.map((value) => pickWord(wordByValue, value)))
}

export async function resolveWordSet(values: string[]): Promise<ResolvedWordSet> {
  const uniqueValues = Array.from(new Set(values))
  const added = await runWriteTransaction(WordStoreNames, (transaction) =>
    addWordsIn(transaction, uniqueValues),
  )
  const newWords = uniqueValues.filter((_value, index) => added[index].isCreated)
  if (newWords.length) {
    recordCreation(await openNoemaDB(), 'wordCount', newWords.length)
  }
  return {
    wordByValue: new Map(
      uniqueValues.map((value, index) => [value, { wordId: added[index].nodeId, value }]),
    ),
    newWords,
  }
}

async function addWordsIn(transaction: IDBTransaction, values: string[]): Promise<AddedWord[]> {
  const added: AddedWord[] = []
  for (const value of values) {
    added.push(await addWord(transaction, value, new Date()))
  }
  return added
}

function pickWord(wordByValue: Map<string, ResolvedWord>, value: string): ResolvedWord {
  const word = wordByValue.get(value)
  if (!word) {
    throw new Error(`만들지 못한 단어: ${value}`)
  }
  return word
}
