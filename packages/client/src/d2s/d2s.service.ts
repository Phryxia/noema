import { getRelationsBySide } from '../relation/getRelationsBySide'
import type { DocumentToSentenceRelation } from '../relation/types'

export function getDocumentToSentenceRelationsByDocument(
  documentId: string,
): Promise<DocumentToSentenceRelation[]> {
  return getRelationsBySide<DocumentToSentenceRelation>(
    documentId,
    'from',
    'DocumentToSentence',
  )
}

export function getDocumentToSentenceRelationsBySentence(
  sentenceId: string,
): Promise<DocumentToSentenceRelation[]> {
  return getRelationsBySide<DocumentToSentenceRelation>(sentenceId, 'to', 'DocumentToSentence')
}
