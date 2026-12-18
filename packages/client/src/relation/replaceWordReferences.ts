import { replaceBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { COMMENT_INDEX, RELATIONS_STORE } from '../db/consts'
import { awaitRequest } from '../db/utils'
import { NumericWordIndexNames } from './consts'
import type { WordOrSentence } from './types'

interface StoredWordReferences {
  relationId: number
  wordId?: number
  word1Id?: number
  word2Id?: number
  word3Id?: number
  comment?: WordOrSentence
}

export async function replaceWordReferences(
  transaction: IDBTransaction,
  fromId: number,
  toId: number,
): Promise<void> {
  const relationStore = transaction.objectStore(RELATIONS_STORE)
  const targets = new Map<number, StoredWordReferences>()

  for (const indexName of NumericWordIndexNames) {
    await collectRelations(relationStore.index(indexName), fromId, targets)
  }
  await collectRelations(relationStore.index(COMMENT_INDEX), ['word', fromId], targets)

  targets.forEach((relation) => {
    replaceIdsInRelation(relation, fromId, toId)
    relationStore.put(relation)
  })
  await replaceBiRelationWordReferencesIn(transaction, fromId, toId)
}

async function collectRelations(
  index: IDBIndex,
  key: IDBValidKey,
  targets: Map<number, StoredWordReferences>,
): Promise<void> {
  const relations = await awaitRequest<StoredWordReferences[]>(index.getAll(key))
  relations.forEach((relation) => targets.set(relation.relationId, relation))
}

function replaceIdsInRelation(
  relation: StoredWordReferences,
  fromId: number,
  toId: number,
): void {
  if (relation.wordId === fromId) {
    relation.wordId = toId
  }
  if (relation.word1Id === fromId) {
    relation.word1Id = toId
  }
  if (relation.word2Id === fromId) {
    relation.word2Id = toId
  }
  if (relation.word3Id === fromId) {
    relation.word3Id = toId
  }
  if (relation.comment?.type === 'word' && relation.comment.id === fromId) {
    relation.comment.id = toId
  }
}
