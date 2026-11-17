export type ChangedConcern =
  'word' | 'sentence' | 'document' | 'relation' | 'biRelation' | 'backup'

export const ChangedConcernLabels: Record<ChangedConcern, string> = {
  word: '단어',
  sentence: '문장',
  document: '문서',
  relation: '관계',
  biRelation: '쌍방관계',
  backup: '백업 가져오기',
}
