import type { WordRelationType } from '../relation/types'

export interface QnaRowEntry {
  id: string | null
  type: WordRelationType
  createdAt: Date
  words: ResolvedWord[]
  answer: QnaAnswer
  comment: ResolvedText | null
}

export interface QnaEntry extends QnaRowEntry {
  id: string
}

export type QnaAnswer =
  { kind: 'text'; text: ResolvedText } | { kind: 'selection'; word: ResolvedWord }

export type ResolvedText =
  { type: 'word'; word: ResolvedWord } | { type: 'sentence'; sentenceId: string; value: string }

export interface ResolvedWord {
  wordId: string
  value: string
}
