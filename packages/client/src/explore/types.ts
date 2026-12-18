import type { RelationQuestion } from '../relation/types'
import type { Lexis } from '../word/types'
import type { TextWriterMode } from '../writer/types'

export interface QuestionDraft {
  question: RelationQuestion
  lexes: Lexis[]
}

export type QuestionPick =
  { status: 'ok'; draft: QuestionDraft } | { status: 'noType' } | { status: 'noWord' }

export interface AnswerDraft {
  text: string
}

export interface CommentDraft {
  mode: TextWriterMode
  text: string
}
