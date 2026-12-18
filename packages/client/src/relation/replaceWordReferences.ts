import { replaceBiRelationWordReferencesIn } from '../biRelation/biRelationTx'
import { RELATIONS_STORE } from '../db/consts'
import { awaitRequest } from '../db/utils'
import { CompoundWordIndexNames, NumericWordIndexNames } from './consts'
import type { WordOrSentence } from './types'

interface StoredWordReferences {
  relationId: number
  wordId?: number
  wordIds?: number[]
  word1Id?: number
  word2Id?: number
  word3Id?: number
  answer?: WordOrSentence | null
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
  for (const indexName of CompoundWordIndexNames) {
    await collectRelations(relationStore.index(indexName), ['word', fromId], targets)
  }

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
  if (relation.wordIds) {
    relation.wordIds = relation.wordIds.map((wordId) => (wordId === fromId ? toId : wordId))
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
  replaceWordRef(relation.answer, fromId, toId)
  replaceWordRef(relation.comment, fromId, toId)
}

function replaceWordRef(
  ref: WordOrSentence | null | undefined,
  fromId: number,
  toId: number,
): void {
  if (ref?.type === 'word' && ref.id === fromId) {
    ref.id = toId
  }
}
