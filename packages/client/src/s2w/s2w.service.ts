import { getRelationsBySide } from '../relation/getRelationsBySide'
import type { SentenceToWordRelation } from '../relation/types'

export function getSentenceToWordRelationsBySentence(
  sentenceId: string,
): Promise<SentenceToWordRelation[]> {
  return getRelationsBySide<SentenceToWordRelation>(sentenceId, 'from', 'SentenceToWord')
}

export function getSentenceToWordRelationsByWord(
  wordId: string,
): Promise<SentenceToWordRelation[]> {
  return getRelationsBySide<SentenceToWordRelation>(wordId, 'to', 'SentenceToWord')
}
