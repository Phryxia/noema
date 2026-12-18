export interface WordOrSentence {
  type: 'word' | 'sentence'
  id: number
}

export interface SentenceRef extends WordOrSentence {
  type: 'sentence'
}

export interface RelationBase {
  relationId: number
  createdAt: Date
  modifiedAt?: Date
}

export interface WordRelationBase extends RelationBase {
  comment?: WordOrSentence
}

export interface TernaryWords {
  word1Id: number
  word2Id: number
  word3Id: number
}

export type WordKey = keyof TernaryWords

export interface DocumentToSentenceRelation extends RelationBase {
  type: 'DocumentToSentence'
  documentId: number
  sentenceId: number
}

export interface DocumentTitleRelation extends RelationBase {
  type: 'DocumentTitle'
  documentId: number
  sentenceId: number
}

export interface SentenceToWordRelation extends RelationBase {
  type: 'SentenceToWord'
  sentenceId: number
  wordId: number
}

interface TagRelationBase extends RelationBase {
  type: 'Tag'
  wordId: number
  comment?: WordOrSentence
}

export interface SentenceTagRelation extends TagRelationBase {
  sentenceId: number
}

export interface DocumentTagRelation extends TagRelationBase {
  documentId: number
}

export type TagRelation = SentenceTagRelation | DocumentTagRelation

export interface WordExplainRelation extends WordRelationBase {
  type: 'WordExplain'
  wordId: number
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
  wordIds: number[]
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
