import {
  DOCUMENTS_STORE,
  RELATIONS_STORE,
  SENTENCES_STORE,
  WORD_NODES_STORE,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalRelationType } from '../relation/types'
import { UniversalRelationSpecs } from '../relation/consts'
import { addUniversalRelationIn } from '../relation/universalRelationTx'
import { addTextNodeIn } from '../text/textNodeTx'
import type { TextNodeKind } from '../text/types'
import { setPropsIn } from '../universalTx'
import { addUniversalWordIn } from '../word/universalWordTx'
import { getMappedIdIn, putMappingIn, resolveTargetIn } from './legacyIdMapTx'
import type {
  LegacyConversionReport,
  LegacyRelation,
  LegacyText,
  LegacyTrieNode,
} from './types'
import { resolveLegacyRelationEnds, restoreLegacyWordValues } from './utils'

export async function convertLegacyDataIn(
  transaction: IDBTransaction,
): Promise<LegacyConversionReport> {
  const words = await convertWordsIn(transaction)
  const sentences = await convertTextsIn(transaction, 'sentence', SENTENCES_STORE)
  const documents = await convertTextsIn(transaction, 'document', DOCUMENTS_STORE)
  const skippedRelationIds: number[] = []
  const relations = await convertRelationsIn(transaction, skippedRelationIds)
  return { words, sentences, documents, relations, skippedRelationIds }
}

async function convertWordsIn(transaction: IDBTransaction): Promise<number> {
  const nodes = await awaitRequest<LegacyTrieNode[]>(
    transaction.objectStore(WORD_NODES_STORE).getAll(),
  )
  const values = restoreLegacyWordValues(nodes)
  let converted = 0
  for (const node of nodes) {
    const value = values.get(node.nodeId)
    if (!node.createdAt || !value || (await getMappedIdIn(transaction, 'word', node.nodeId))) {
      continue
    }
    const { wordId } = await addUniversalWordIn(transaction, value, node.createdAt)
    await stampModifiedAtIn(transaction, wordId, node.modifiedAt)
    putMappingIn(transaction, { kind: 'word', legacyId: node.nodeId, id: wordId })
    converted += 1
  }
  return converted
}

async function convertTextsIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  storeName: string,
): Promise<number> {
  const store = transaction.objectStore(storeName)
  const legacyIds = await awaitRequest(store.getAllKeys())
  const texts = await awaitRequest<LegacyText[]>(store.getAll())
  let converted = 0
  for (const [index, text] of texts.entries()) {
    const legacyId = Number(legacyIds[index])
    if (!text.value || (await getMappedIdIn(transaction, kind, legacyId))) {
      continue
    }
    const id = await addTextNodeIn(
      transaction,
      kind,
      text.value,
      text.source ?? '',
      text.createdAt,
    )
    await stampModifiedAtIn(transaction, id, text.modifiedAt)
    putMappingIn(transaction, { kind, legacyId, id })
    converted += 1
  }
  return converted
}

async function convertRelationsIn(
  transaction: IDBTransaction,
  skippedRelationIds: number[],
): Promise<number> {
  const relations = await awaitRequest<LegacyRelation[]>(
    transaction.objectStore(RELATIONS_STORE).getAll(),
  )
  let converted = 0
  for (const relation of relations) {
    if (await getMappedIdIn(transaction, 'relation', relation.relationId)) {
      continue
    }
    const id = await convertRelationIn(transaction, relation)
    if (!id) {
      skippedRelationIds.push(relation.relationId)
      continue
    }
    putMappingIn(transaction, { kind: 'relation', legacyId: relation.relationId, id })
    converted += 1
  }
  return converted
}

async function convertRelationIn(
  transaction: IDBTransaction,
  relation: LegacyRelation,
): Promise<string | undefined> {
  if (!(relation.type in UniversalRelationSpecs)) {
    return undefined
  }
  const ends = resolveLegacyRelationEnds(relation)
  const from = await resolveTargetIn(transaction, ends.from)
  const to = await resolveTargetIn(transaction, ends.to)
  const relationName = await resolveTargetIn(transaction, ends.relationName)
  const comment = await resolveTargetIn(transaction, ends.comment)
  const isReferenceLost = (ends.relationName && !relationName) || (ends.comment && !comment)
  if (!from || !to || isReferenceLost) {
    return undefined
  }
  const id = await addUniversalRelationIn(
    transaction,
    { type: relation.type as UniversalRelationType, from, to, relationName, comment },
    relation.createdAt,
  )
  await stampModifiedAtIn(transaction, id, relation.modifiedAt)
  return id
}

async function stampModifiedAtIn(
  transaction: IDBTransaction,
  id: string,
  modifiedAt?: Date,
): Promise<void> {
  if (modifiedAt) {
    await setPropsIn(transaction, id, { modifiedAt: modifiedAt.toISOString() })
  }
}
