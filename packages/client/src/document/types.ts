import type { Sentence } from '../sentence/types'

export interface Document {
  documentId: string
  value: string
  createdAt: Date
  modifiedAt?: Date
  source?: string
}

export interface RecentDocumentSlot {
  documentId: string
  createdAt: Date
}

export interface RecentDocument extends RecentDocumentSlot {
  title: string | null
}

export interface DocumentTitleEntry {
  relationId: string
  sentence: Sentence
}

export type ResolvedTitle = string | null
