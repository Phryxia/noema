import type { UniversalText } from '../text/types'

export interface AddedUniversalDocument {
  documentId: string
  titleSentenceId: string
  titleRelationId: string
}

export interface UniversalDocumentTitle {
  relationId: string
  sentence: UniversalText
}

export interface FoundDocumentTitle {
  title: UniversalDocumentTitle | null
  danglingRelationIds: string[]
}

export interface SavedDocumentTitle {
  createdSentences: number
  createdRelations: number
  deletedRelations: number
}
