export interface BiRelation {
  biRelationId: number
  wordId: string
  inverseWordId: string
  createdAt: Date
  modifiedAt?: Date
}

export interface BiRelationEntry {
  biRelationId: number
  word: string
  inverseWord: string
  createdAt: Date
  modifiedAt?: Date
}
