import type { UniversalRelationSpec, UniversalRelationType } from './types'

export const RELATION_CREATED_AT_KEY = 'relationCreatedAt'
export const CommentTargetFlags = ['isWord', 'isSentence']
export const RelationNameTargetFlags = ['isWord']

export const UniversalRelationSpecs: Record<UniversalRelationType, UniversalRelationSpec> = {
  NamedAssociation: {
    fromFlags: ['isWord'],
    toFlags: ['isWord'],
    hasRelationName: true,
    hasComment: true,
  },
  WordExplain: {
    fromFlags: ['isWord'],
    toFlags: ['isSentence'],
    hasRelationName: false,
    hasComment: true,
  },
  DocumentToSentence: {
    fromFlags: ['isDocument'],
    toFlags: ['isSentence'],
    hasRelationName: false,
    hasComment: false,
  },
  DocumentTitle: {
    fromFlags: ['isDocument'],
    toFlags: ['isSentence'],
    hasRelationName: false,
    hasComment: false,
  },
  SentenceToWord: {
    fromFlags: ['isSentence'],
    toFlags: ['isWord'],
    hasRelationName: false,
    hasComment: false,
  },
  Tag: {
    fromFlags: ['isSentence', 'isDocument'],
    toFlags: ['isWord'],
    hasRelationName: false,
    hasComment: true,
  },
}
