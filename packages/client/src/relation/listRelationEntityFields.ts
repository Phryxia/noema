import type { MetaField } from '../meta/MetaFields/MetaFields'
import type { Relation } from './types'

export function listRelationEntityFields(relation: Relation): MetaField[] {
  const fields: MetaField[] = [
    { label: 'relationId', value: relation.relationId },
    ...listTargetFields(relation),
    { label: 'commentId', value: 'comment' in relation ? relation.comment?.id : undefined },
  ]
  return fields
    .filter(({ value }) => value !== undefined)
    .map((field) => ({ ...field, isEntityId: true }))
}

function listTargetFields(relation: Relation): MetaField[] {
  if (relation.type === 'NamedAssociation') {
    return [
      { label: 'word1Id', value: relation.word1Id },
      { label: 'relationNameId', value: relation.word3Id },
      { label: 'word2Id', value: relation.word2Id },
    ]
  }
  if (relation.type === 'WordExplain') {
    return [
      { label: 'wordId', value: relation.wordId },
      { label: 'answerId', value: relation.answer.id },
    ]
  }
  if (relation.type === 'SentenceToWord') {
    return [
      { label: 'sentenceId', value: relation.sentenceId },
      { label: 'wordId', value: relation.wordId },
    ]
  }
  if (relation.type === 'Tag') {
    return [
      'sentenceId' in relation
        ? { label: 'sentenceId', value: relation.sentenceId }
        : { label: 'documentId', value: relation.documentId },
      { label: 'wordId', value: relation.wordId },
    ]
  }
  return [
    { label: 'documentId', value: relation.documentId },
    { label: 'sentenceId', value: relation.sentenceId },
  ]
}
