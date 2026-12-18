import { placeWordKeys } from '../relation/placeWordKeys'
import { QuestionSpecs } from '../relation/questionSpecs'
import type { QuestionAnswer, QuestionGiven } from '../relation/questionSpecs'
import type {
  NewRelation,
  RelationQuestion,
  TernaryWords,
  WordOrSentence,
} from '../relation/types'

export interface RelationTargets {
  answer: WordOrSentence | null
  comment: WordOrSentence | null
}

type GivenWords = { wordId: number } | Partial<TernaryWords>

type AnswerFields = { answer?: WordOrSentence }

export function createNewRelation(
  question: RelationQuestion,
  targets: RelationTargets,
): NewRelation {
  const spec = QuestionSpecs[question.type]
  const comment = targets.comment ? { comment: targets.comment } : {}
  return {
    type: question.type,
    ...placeGivenWords(spec.given, question.wordIds),
    ...createAnswerFields(spec.answer, targets),
    ...comment,
  } as NewRelation
}

function placeGivenWords(given: QuestionGiven, wordIds: number[]): GivenWords {
  if (given === 'wordId') {
    return { wordId: wordIds[0] }
  }
  return placeWordKeys(given, wordIds)
}

function createAnswerFields(answer: QuestionAnswer, targets: RelationTargets): AnswerFields {
  switch (answer.kind) {
    case 'text':
      return { answer: requireTarget(targets.answer) }
    case 'none':
      return {}
  }
}

function requireTarget(target: WordOrSentence | null): WordOrSentence {
  if (!target) {
    throw new Error('답을 입력해야 합니다')
  }
  return target
}
