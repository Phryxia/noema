import { QuestionSpecs } from '../relation/questionSpecs'
import type { WordRelationType } from '../relation/types'

export function getQuestionTypeLabel(type: WordRelationType): string {
  return QuestionSpecs[type].label
}
