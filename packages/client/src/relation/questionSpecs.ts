import type { WordKey, WordRelationType } from './types'
import type { Option } from '../shared/types'

export type QuestionGiven = 'wordId' | WordKey[]

export type QuestionAnswer = { kind: 'text' } | { kind: 'none' }

export interface SubjectWordSpec {
  count: number
  layout?: 'directed'
}

export interface QuestionSpec {
  label: string
  given: QuestionGiven
  answer: QuestionAnswer
  subject: SubjectWordSpec
  isExplorable?: boolean
}

export const QuestionSpecs: Record<WordRelationType, QuestionSpec> = {
  WordExplain: {
    label: '단어 설명',
    given: 'wordId',
    answer: { kind: 'text' },
    subject: { count: 1 },
    isExplorable: true,
  },
  NamedAssociation: {
    label: '관계 짓기',
    given: ['word1Id', 'word2Id', 'word3Id'],
    answer: { kind: 'none' },
    subject: { count: 3, layout: 'directed' },
  },
}

export const WordRelationTypes = Object.keys(QuestionSpecs) as WordRelationType[]

export const QuestionTypeOptions: Option<WordRelationType>[] = WordRelationTypes.map(
  (value) => ({ value, label: QuestionSpecs[value].label }),
)
