export interface NewStoredRelation {
  type: string
  [field: string]: unknown
}

export interface StoredRelation extends NewStoredRelation {
  relationId: number
}

export interface StoredBiRelation {
  wordId: number
  inverseWordId: number
}

export interface MigrationContext {
  labelWordIds: Map<string, number>
  inverseWordIds: Map<number, number[]>
  tagKeys: Set<string>
  tripleKeys: Set<string>
}

export interface MigrationPlan {
  removedIds: number[]
  replaced: StoredRelation[]
  added: NewStoredRelation[]
}
