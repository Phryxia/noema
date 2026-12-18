import type { RelationQuestion, TernaryWords } from './types'

export function getTernaryWordIds(question: RelationQuestion): TernaryWords | null {
  if (question.type !== 'NamedAssociation') {
    return null
  }
  const [word1Id, word2Id, word3Id] = question.wordIds
  if (word1Id === undefined || word2Id === undefined || word3Id === undefined) {
    return null
  }
  return { word1Id, word2Id, word3Id }
}
