import { RetiredRelationTypes } from './consts'
import { convertRetiredRelation } from './convertRetiredRelation'
import { createTagKey, createTripleKey } from './readStoredFields'
import type { MigrationContext, MigrationPlan, StoredBiRelation, StoredRelation } from './types'

export function planRetiredRelationMigration(
  relations: StoredRelation[],
  labelWordIds: Map<string, number>,
  biRelations: StoredBiRelation[],
): MigrationPlan {
  const context = createContext(relations, labelWordIds, biRelations)
  const plan: MigrationPlan = { removedIds: [], replaced: [], added: [] }
  relations
    .filter((relation) => RetiredRelationTypes.has(relation.type))
    .sort((a, b) => a.relationId - b.relationId)
    .forEach((relation) => {
      const [first, ...rest] = convertRetiredRelation(relation, context)
      if (!first) {
        plan.removedIds.push(relation.relationId)
        return
      }
      plan.replaced.push({ ...first, relationId: relation.relationId })
      plan.added.push(...rest)
    })
  return plan
}

function createContext(
  relations: StoredRelation[],
  labelWordIds: Map<string, number>,
  biRelations: StoredBiRelation[],
): MigrationContext {
  const inverseWordIds = new Map<number, number[]>()
  biRelations.forEach(({ wordId, inverseWordId }) => {
    inverseWordIds.set(wordId, (inverseWordIds.get(wordId) ?? []).concat(inverseWordId))
  })
  const tagKeys = new Set<string>()
  const tripleKeys = new Set<string>()
  relations.forEach((relation) => {
    const { type, sentenceId, wordId, word1Id, word2Id, word3Id } = relation
    if (type === 'Tag' && typeof sentenceId === 'number' && typeof wordId === 'number') {
      tagKeys.add(createTagKey(sentenceId, wordId))
    }
    if (
      type === 'NamedAssociation' &&
      typeof word1Id === 'number' &&
      typeof word2Id === 'number' &&
      typeof word3Id === 'number'
    ) {
      tripleKeys.add(createTripleKey(word1Id, word2Id, word3Id))
    }
  })
  return { labelWordIds, inverseWordIds, tagKeys, tripleKeys }
}
