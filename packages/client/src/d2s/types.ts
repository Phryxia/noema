import type { ResolvedTitle } from '../document/types'

export interface D2sEntry {
  id: string
  createdAt: Date
  document: ResolvedDocument
  sentence: ResolvedSentence
}

export interface ResolvedDocument {
  documentId: string
  title: ResolvedTitle
}

export interface ResolvedSentence {
  sentenceId: string
  value: string
}
