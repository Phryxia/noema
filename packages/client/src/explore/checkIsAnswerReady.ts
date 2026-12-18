import type { AnswerDraft } from './types'
import { QuestionSpecs } from '../relation/questionSpecs'
import type { RelationQuestion } from '../relation/types'

export function checkIsAnswerReady(question: RelationQuestion, answer: AnswerDraft): boolean {
  const spec = QuestionSpecs[question.type].answer
  switch (spec.kind) {
    case 'text':
      return !!answer.text
    case 'none':
      return true
  }
}
