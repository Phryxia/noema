import type { WordRelationType } from './types'
import type { QuestionDraft } from '../explore/types'

export function createRelationDraft(type: WordRelationType, words: string[]): QuestionDraft {
  return {
    question: { type, wordIds: words.map((_, index) => index) },
    lexes: words.map((value, nodeId) => ({ nodeId, value })),
  }
}
