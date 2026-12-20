import type { WordRelation } from './types'

export function getQuestionWordIds(relation: WordRelation): string[] {
  switch (relation.type) {
    case 'WordExplain':
      return [relation.wordId]
    case 'NamedAssociation':
      return [relation.word1Id, relation.word2Id, relation.word3Id]
  }
}
