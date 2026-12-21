import {
  DOCUMENTS_STORE,
  LEGACY_ID_MAP_STORE,
  RELATIONS_STORE,
  SENTENCES_STORE,
  UNIVERSAL_ENTITIES_STORE,
  WORD_META_STORE,
  WORD_NODES_STORE,
} from '../../db/consts'
import { DbSteps } from '../../db/progress/consts'
import { paintDbStepIn, runWritesWithProgress, showDbStep } from '../../db/progress/dbProgress'
import { awaitRequest } from '../../db/utils'
import type { UniversalEntity } from '../types'
import { WORD_TRIE_ROOT_ID_KEY } from '../word/consts'
import { convertLegacyRecords } from './convertLegacyRecords'
import { createMemoryGraph } from './memoryGraph'
import { createMappingKey } from './placeholderTx'
import type { LegacyConversionState } from './placeholderTx'
import type {
  LegacyConversionReport,
  LegacyIdMapping,
  LegacyRecords,
  LegacyRelation,
  LegacyText,
  LegacyTextRecord,
  LegacyTrieNode,
} from './types'

const EmptyReport: LegacyConversionReport = {
  words: 0,
  sentences: 0,
  documents: 0,
  relations: 0,
  skippedRelationIds: [],
  missingTargets: 0,
}

export async function convertLegacyDataIn(
  transaction: IDBTransaction,
  records: LegacyRecords,
): Promise<LegacyConversionReport> {
  if (!checkHasLegacyRecords(records)) {
    return EmptyReport
  }
  showDbStep(DbSteps.loadLegacy)
  const state = await loadStateIn(transaction)
  await paintDbStepIn(transaction, DbSteps.convertLegacy)
  const report = convertLegacyRecords(state, records)
  await flushStateIn(transaction, state)
  return report
}

export function checkHasLegacyRecords(records: LegacyRecords): boolean {
  return Object.values(records).some((items: unknown[]) => items.length > 0)
}

async function loadStateIn(transaction: IDBTransaction): Promise<LegacyConversionState> {
  const entities = await awaitRequest<UniversalEntity[]>(
    transaction.objectStore(UNIVERSAL_ENTITIES_STORE).getAll(),
  )
  const mappings = await awaitRequest<LegacyIdMapping[]>(
    transaction.objectStore(LEGACY_ID_MAP_STORE).getAll(),
  )
  const rootId = await awaitRequest<string | undefined>(
    transaction.objectStore(WORD_META_STORE).get(WORD_TRIE_ROOT_ID_KEY),
  )
  return {
    graph: createMemoryGraph(entities, rootId),
    mappedIds: new Map(
      mappings.map(({ kind, legacyId, id }) => [createMappingKey(kind, legacyId), id]),
    ),
    newMappings: [],
    placeholderIds: new Set(),
  }
}

export async function loadLegacyRecordsIn(transaction: IDBTransaction): Promise<LegacyRecords> {
  showDbStep(DbSteps.loadLegacy)
  return {
    trieNodes: await awaitRequest<LegacyTrieNode[]>(
      transaction.objectStore(WORD_NODES_STORE).getAll(),
    ),
    sentences: await loadTextsIn(transaction, SENTENCES_STORE),
    documents: await loadTextsIn(transaction, DOCUMENTS_STORE),
    relations: await awaitRequest<LegacyRelation[]>(
      transaction.objectStore(RELATIONS_STORE).getAll(),
    ),
  }
}

async function loadTextsIn(
  transaction: IDBTransaction,
  storeName: string,
): Promise<LegacyTextRecord[]> {
  const store = transaction.objectStore(storeName)
  const legacyIds = await awaitRequest(store.getAllKeys())
  const texts = await awaitRequest<LegacyText[]>(store.getAll())
  return texts.map((text, index) => ({ legacyId: Number(legacyIds[index]), text }))
}

async function flushStateIn(
  transaction: IDBTransaction,
  { graph, newMappings }: LegacyConversionState,
): Promise<void> {
  const entityStore = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const mapStore = transaction.objectStore(LEGACY_ID_MAP_STORE)
  const writes: (() => IDBRequest)[] = []
  graph.dirtyIds.forEach((id) => {
    const entity = graph.entities.get(id)
    if (entity) {
      writes.push(() => entityStore.put(entity))
    }
  })
  newMappings.forEach((mapping) => writes.push(() => mapStore.put(mapping)))
  await runWritesWithProgress(DbSteps.writeConverted, writes)
  if (graph.rootId !== undefined) {
    transaction.objectStore(WORD_META_STORE).put(graph.rootId, WORD_TRIE_ROOT_ID_KEY)
  }
}
