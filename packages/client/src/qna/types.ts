import type { WordRelationType } from '../relation/types'

export interface QnaRowEntry {
  id: number | null
  type: WordRelationType
  createdAt: Date
  words: ResolvedWord[]
  answer: QnaAnswer
  comment: ResolvedText | null
}

export interface QnaEntry extends QnaRowEntry {
  id: number
}

export type QnaAnswer =
  { kind: 'text'; text: ResolvedText } | { kind: 'selection'; word: ResolvedWord }

export type ResolvedText =
  { type: 'word'; word: ResolvedWord } | { type: 'sentence'; sentenceId: number; value: string }

export interface ResolvedWord {
  wordId: number
  value: string
}
