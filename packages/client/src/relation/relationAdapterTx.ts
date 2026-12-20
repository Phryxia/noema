import { listRelationsBySideIn } from '../uim/relation/relationEndsTx'
import type { RelationSide } from '../uim/relation/relationEndsTx'
import type {
  NewUniversalRelation,
  UniversalRelation,
  UniversalRelationType,
} from '../uim/relation/types'
import { readUniversalRelationIn } from '../uim/relation/universalRelationTx'
import { getEntityIn } from '../uim/universalTx'
import type { NewRelation, Relation, RelationBase, WordOrSentence } from './types'

export async function toRelationIn(
  transaction: IDBTransaction,
  relation: UniversalRelation,
): Promise<Relation> {
  const base: RelationBase = { relationId: relation.id, createdAt: relation.createdAt }
  if (relation.modifiedAt) {
    base.modifiedAt = relation.modifiedAt
  }
  const { from, to } = relation
  const comment = relation.comment
    ? { comment: await toTextRefIn(transaction, relation.comment) }
    : {}
  switch (relation.type) {
    case 'NamedAssociation':
      return {
        ...base,
        type: relation.type,
        word1Id: from,
        word2Id: to,
        word3Id: relation.relationName ?? '',
        ...comment,
      }
    case 'WordExplain':
      return {
        ...base,
        type: relation.type,
        wordId: from,
        answer: { type: 'sentence', id: to },
        ...comment,
      }
    case 'DocumentToSentence':
    case 'DocumentTitle':
      return { ...base, type: relation.type, documentId: from, sentenceId: to }
    case 'SentenceToWord':
      return { ...base, type: relation.type, sentenceId: from, wordId: to }
    case 'Tag':
      if (await checkHasFlagIn(transaction, from, 'isDocument')) {
        return { ...base, type: relation.type, documentId: from, wordId: to, ...comment }
      }
      return { ...base, type: relation.type, sentenceId: from, wordId: to, ...comment }
  }
}

export async function toRelationsIn(
  transaction: IDBTransaction,
  relations: UniversalRelation[],
): Promise<Relation[]> {
  const converted: Relation[] = []
  for (const relation of relations) {
    converted.push(await toRelationIn(transaction, relation))
  }
  return converted
}

export async function readRelationIn(
  transaction: IDBTransaction,
  relationId: string,
): Promise<Relation | null> {
  const relation = await readUniversalRelationIn(transaction, relationId)
  return relation ? toRelationIn(transaction, relation) : null
}

export async function listRelationsIn<TRelation extends Relation>(
  transaction: IDBTransaction,
  nodeId: string,
  side: RelationSide,
  type: UniversalRelationType,
): Promise<TRelation[]> {
  const relations = await listRelationsBySideIn(transaction, nodeId, side, type)
  return (await toRelationsIn(transaction, relations)) as TRelation[]
}

export function toNewUniversalRelation(relation: NewRelation): NewUniversalRelation {
  const comment = relation.comment?.id
  if (relation.type === 'NamedAssociation') {
    return {
      type: relation.type,
      from: relation.word1Id,
      to: relation.word2Id,
      relationName: relation.word3Id,
      comment,
    }
  }
  return { type: relation.type, from: relation.wordId, to: relation.answer.id, comment }
}

async function toTextRefIn(transaction: IDBTransaction, id: string): Promise<WordOrSentence> {
  const isWord = await checkHasFlagIn(transaction, id, 'isWord')
  return { type: isWord ? 'word' : 'sentence', id }
}

async function checkHasFlagIn(
  transaction: IDBTransaction,
  id: string,
  flag: string,
): Promise<boolean> {
  const entity = await getEntityIn(transaction, id)
  return entity?.type === 'node' && entity.props[flag] === true
}
