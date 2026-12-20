import { hydrateD2sEntries } from '../d2s/hydrateD2sEntries'
import type { D2sEntry } from '../d2s/types'
import { EmptyComment } from '../explore/consts'
import type { AnswerDraft, CommentDraft } from '../explore/types'
import { hydrateS2wEntries } from '../s2w/hydrateS2wEntries'
import type { S2wEntry } from '../s2w/types'
import { getSentence } from '../sentence/sentence.service'
import { hydrateTagEntries } from '../tag/hydrateTagEntries'
import type { TagEntry } from '../tag/types'
import { getWordValues } from '../word/getWordValues'
import { getQuestionWordIds } from './getQuestionWordIds'
import { getRelation } from './getRelation'
import { getRelationAnswer } from './getRelationAnswer'
import type {
  DocumentTitleRelation,
  DocumentToSentenceRelation,
  SentenceToWordRelation,
  TagRelation,
  WordOrSentence,
  WordRelation,
} from './types'

export type RelationSnapshot =
  WordRelationSnapshot | DocumentToSentenceSnapshot | SentenceToWordSnapshot | TagSnapshot

export interface WordRelationSnapshot {
  kind: 'word'
  relation: WordRelation
  words: string[]
  answer: AnswerDraft
  comment: CommentDraft
}

export interface DocumentToSentenceSnapshot {
  kind: 'd2s'
  relation: DocumentToSentenceRelation | DocumentTitleRelation
  entry: D2sEntry
}

export interface SentenceToWordSnapshot {
  kind: 's2w'
  relation: SentenceToWordRelation
  entry: S2wEntry
}

export interface TagSnapshot {
  kind: 'tag'
  relation: TagRelation
  entry: TagEntry
}

export async function loadRelationSnapshot(
  relationId: string,
): Promise<RelationSnapshot | null> {
  const relation = await getRelation(relationId)
  if (!relation) {
    return null
  }
  if (relation.type === 'DocumentToSentence' || relation.type === 'DocumentTitle') {
    const [entry] = await hydrateD2sEntries([relation])
    return { kind: 'd2s', relation, entry }
  }
  if (relation.type === 'SentenceToWord') {
    const [entry] = await hydrateS2wEntries([relation])
    return { kind: 's2w', relation, entry }
  }
  if (relation.type === 'Tag') {
    const [entry] = await hydrateTagEntries([relation])
    return { kind: 'tag', relation, entry }
  }
  const { text } = await createTextDraft(getRelationAnswer(relation))
  return {
    kind: 'word',
    relation,
    words: await getWordValues(getQuestionWordIds(relation)),
    answer: { text },
    comment: await createTextDraft(relation.comment),
  }
}

async function createTextDraft(ref: WordOrSentence | null | undefined): Promise<CommentDraft> {
  if (!ref) {
    return EmptyComment
  }
  if (ref.type === 'word') {
    const [value] = await getWordValues([ref.id])
    return { mode: '단어', text: value }
  }
  const sentence = await getSentence(ref.id)
  return { mode: '문장', text: sentence?.value ?? '' }
}
