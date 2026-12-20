import type { WordRelationType } from './types'
import type { QuestionDraft } from '../explore/types'

export function createRelationDraft(type: WordRelationType, words: string[]): QuestionDraft {
  return {
    question: { type, wordIds: words.map((_, index) => String(index)) },
    lexes: words.map((value, index) => ({ nodeId: String(index), value })),
  }
}
