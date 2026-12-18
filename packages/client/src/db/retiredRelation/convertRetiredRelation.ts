import { SentenceTagSourceTypes } from './consts'
import { getReplacementLabel } from './getReplacementLabel'
import { createTagKey, createTripleKey, readNumbers, readSentenceId } from './readStoredFields'
import type { MigrationContext, NewStoredRelation, StoredRelation } from './types'

export function convertRetiredRelation(
  relation: StoredRelation,
  context: MigrationContext,
): NewStoredRelation[] {
  if (SentenceTagSourceTypes.has(relation.type)) {
    return createSentenceTags(relation, context)
  }
  const label = getReplacementLabel(relation)
  if (!label) {
    return []
  }
  return createNamedAssociations(relation, label, context)
}

function createSentenceTags(
  relation: StoredRelation,
  context: MigrationContext,
): NewStoredRelation[] {
  const sentenceId = readSentenceId(relation.answer)
  if (sentenceId === null) {
    return []
  }
  const tags: NewStoredRelation[] = []
  readSubjectWordIds(relation).forEach((wordId) => {
    const key = createTagKey(sentenceId, wordId)
    if (context.tagKeys.has(key)) {
      return
    }
    context.tagKeys.add(key)
    const tag: NewStoredRelation = {
      type: 'Tag',
      sentenceId,
      wordId,
      createdAt: relation.createdAt,
    }
    if (relation.comment) {
      tag.comment = relation.comment
    }
    tags.push(tag)
  })
  return tags
}

function readSubjectWordIds(relation: StoredRelation): number[] {
  if (relation.type === 'WordsUsage') {
    return readNumbers(relation.wordIds)
  }
  return readNumbers([relation.word1Id, relation.word2Id])
}

function createNamedAssociations(
  relation: StoredRelation,
  label: string,
  context: MigrationContext,
): NewStoredRelation[] {
  const { word1Id, word2Id } = relation
  const word3Id = context.labelWordIds.get(label)
  if (typeof word1Id !== 'number' || typeof word2Id !== 'number' || word3Id === undefined) {
    return []
  }
  const inverseWordIds = context.inverseWordIds.get(word3Id) ?? []
  const triples = [
    [word1Id, word2Id, word3Id],
    ...inverseWordIds.map((inverseWordId) => [word2Id, word1Id, inverseWordId]),
  ]
  const associations: NewStoredRelation[] = []
  triples.forEach(([first, second, third]) => {
    const key = createTripleKey(first, second, third)
    if (context.tripleKeys.has(key)) {
      return
    }
    context.tripleKeys.add(key)
    associations.push({
      type: 'NamedAssociation',
      word1Id: first,
      word2Id: second,
      word3Id: third,
      createdAt: relation.createdAt,
    })
  })
  return associations
}
