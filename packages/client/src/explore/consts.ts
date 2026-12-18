import { QuestionSpecs, WordRelationTypes } from '../relation/questionSpecs'
import type { WordRelationType } from '../relation/types'
import type { AnswerDraft, CommentDraft } from './types'

export const EXPLORE_QUESTION_QUERY_KEY = 'exploreQuestion'
export const CHECKED_TYPES_STORAGE_KEY = 'explore/checkedTypes'

export const MIN_WORD_COUNT = 10

export const ANSWER_INPUT_SELECTOR = [
  'input:not([type="radio"]):not([disabled])',
  'textarea:not([disabled])',
  'button:not([disabled])',
].join(',')

export const ExploreQuestionTypes: WordRelationType[] = WordRelationTypes.filter(
  (type) => QuestionSpecs[type].isExplorable,
)

export const EmptyAnswer: AnswerDraft = { text: '' }

export const EmptyComment: CommentDraft = { mode: '단어', text: '' }
