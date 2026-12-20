export interface WordOrSentence {
  type: 'word' | 'sentence'
  id: string
}

export interface SentenceRef extends WordOrSentence {
  type: 'sentence'
}

export interface RelationBase {
  relationId: string
  createdAt: Date
  modifiedAt?: Date
}

export interface WordRelationBase extends RelationBase {
  comment?: WordOrSentence
}

export interface TernaryWords {
  word1Id: string
  word2Id: string
  word3Id: string
}

export type WordKey = keyof TernaryWords

export interface DocumentToSentenceRelation extends RelationBase {
  type: 'DocumentToSentence'
  documentId: string
  sentenceId: string
}

export interface DocumentTitleRelation extends RelationBase {
  type: 'DocumentTitle'
  documentId: string
  sentenceId: string
}

export interface SentenceToWordRelation extends RelationBase {
  type: 'SentenceToWord'
  sentenceId: string
  wordId: string
}

interface TagRelationBase extends RelationBase {
  type: 'Tag'
  wordId: string
  comment?: WordOrSentence
}

export interface SentenceTagRelation extends TagRelationBase {
  sentenceId: string
}

export interface DocumentTagRelation extends TagRelationBase {
  documentId: string
}

export type TagRelation = SentenceTagRelation | DocumentTagRelation

export interface WordExplainRelation extends WordRelationBase {
  type: 'WordExplain'
  wordId: string
  answer: SentenceRef
}

/**
 * NamedAssociation: `word1`과 `word2` 사이에 `word3`의 유향관계가 있음
 */
export interface TernaryRelation extends WordRelationBase, TernaryWords {
  type: 'NamedAssociation'
}

export type WordRelation = WordExplainRelation | TernaryRelation

export type WordRelationType = WordRelation['type']

export interface RelationQuestion {
  type: WordRelationType
  wordIds: string[]
}

export type Relation =
  | WordRelation
  | DocumentToSentenceRelation
  | DocumentTitleRelation
  | SentenceToWordRelation
  | TagRelation

export type NewRelation = DistributiveOmit<
  WordRelation,
  keyof Omit<WordRelationBase, 'comment'>
>

type DistributiveOmit<T, K extends keyof never> = T extends unknown ? Omit<T, K> : never
