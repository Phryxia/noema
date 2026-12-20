import type { ResolvedDocument, ResolvedSentence } from '../d2s/types'
import type { ResolvedWord } from '../qna/types'

export type TagTarget = { type: 'sentence'; id: string } | { type: 'document'; id: string }

export type ResolvedTagTarget =
  ({ type: 'sentence' } & ResolvedSentence) | ({ type: 'document' } & ResolvedDocument)

export interface TagEntry {
  id: string
  createdAt: Date
  word: ResolvedWord
  target: ResolvedTagTarget
}

export type TagOutcome =
  { kind: 'added' } | { kind: 'removed' } | { kind: 'failure'; reason: string }

export interface TagResult {
  value: string
  outcome: TagOutcome
}
