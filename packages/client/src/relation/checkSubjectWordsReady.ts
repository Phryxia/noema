import { QuestionSpecs } from './questionSpecs'
import type { WordRelationType } from './types'

export function checkSubjectWordsReady(type: WordRelationType, words: string[]): boolean {
  return words.filter(Boolean).length >= QuestionSpecs[type].subject.count
}
