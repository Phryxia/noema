export type TextNodeKind = 'sentence' | 'document'

export interface TextNodeSpec {
  flagKey: string
  createdAtKey: string
  emptyMessage: string
}

export interface UniversalText {
  id: string
  value: string
  createdAt: Date
  modifiedAt?: Date
  source?: string
}
