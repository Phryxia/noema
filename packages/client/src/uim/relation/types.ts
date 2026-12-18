export type UniversalRelationType =
  | 'NamedAssociation'
  | 'WordExplain'
  | 'DocumentToSentence'
  | 'DocumentTitle'
  | 'SentenceToWord'
  | 'Tag'

export interface UniversalRelationEnds {
  from: string
  to: string
  relationName?: string
  comment?: string
}

export interface NewUniversalRelation extends UniversalRelationEnds {
  type: UniversalRelationType
}

export interface UniversalRelation extends NewUniversalRelation {
  id: string
  createdAt: Date
  modifiedAt?: Date
}

export interface UniversalRelationSpec {
  fromFlags: string[]
  toFlags: string[]
  hasRelationName: boolean
  hasComment: boolean
}
