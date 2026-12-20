export interface Sentence {
  sentenceId: string
  value: string
  createdAt: Date
  modifiedAt?: Date
  source?: string
}

export type RecentSentence = Omit<Sentence, 'modifiedAt' | 'source'>
