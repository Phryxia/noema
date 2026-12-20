export type LegacyKind = 'word' | 'sentence' | 'document' | 'relation'

export interface LegacyIdMapping {
  kind: LegacyKind
  legacyId: number
  id: string
}

export interface LegacyConversionReport {
  words: number
  sentences: number
  documents: number
  relations: number
  skippedRelationIds: number[]
  missingTargets: number
}

export interface LegacySideConversionReport {
  recentSlots: number
  biRelations: number
  unmappedBiRelationIds: number[]
}

export interface LegacyTrieNode {
  nodeId: number
  parentNodeId?: number
  value: string
  createdAt?: Date
  modifiedAt?: Date
}

export interface LegacyText {
  value: string
  createdAt: Date
  modifiedAt?: Date
  source?: string
}

export interface LegacyTextRecord {
  legacyId: number
  text: LegacyText
}

export interface LegacyRecords {
  trieNodes: LegacyTrieNode[]
  sentences: LegacyTextRecord[]
  documents: LegacyTextRecord[]
  relations: LegacyRelation[]
}

export interface LegacyReference {
  type: 'word' | 'sentence'
  id: number
}

export interface LegacyRelation {
  relationId: number
  type: string
  createdAt: Date
  modifiedAt?: Date
  wordId?: number
  word1Id?: number
  word2Id?: number
  word3Id?: number
  sentenceId?: number
  documentId?: number
  answer?: LegacyReference
  comment?: LegacyReference
}

export interface LegacyRelationEnds {
  from?: LegacyReferenceTarget
  to?: LegacyReferenceTarget
  relationName?: LegacyReferenceTarget
  comment?: LegacyReferenceTarget
}

export interface LegacyReferenceTarget {
  kind: LegacyKind
  legacyId: number
}
