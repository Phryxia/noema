import {
  LEGACY_ID_MAP_STORE,
  UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
} from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import { RecentSentenceQueue } from '../recent/consts'
import type { RecentSlot } from '../recent/recentQueueTx'
import type { UniversalEntity } from '../types'
import { createMappingKey } from './placeholderTx'
import { rewriteLegacyPaths } from './rewriteLegacyPaths'
import type { FindMappedId } from './rewriteLegacyPaths'
import type { LegacyIdMapping } from './types'

const TextIndexNames = [
  UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
  UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
]
const TextKeys = ['value', 'source']

export async function rewriteLegacyPathsIn(transaction: IDBTransaction): Promise<number> {
  const mappings = await awaitRequest<LegacyIdMapping[]>(
    transaction.objectStore(LEGACY_ID_MAP_STORE).getAll(),
  )
  if (!mappings.length) {
    return 0
  }
  const mappedIds = new Map(
    mappings.map(({ kind, legacyId, id }) => [createMappingKey(kind, legacyId), id]),
  )
  const findMappedId: FindMappedId = (kind, legacyId) =>
    mappedIds.get(createMappingKey(kind, legacyId))
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  let rewritten = 0
  for (const indexName of TextIndexNames) {
    const entities = await awaitRequest<UniversalEntity[]>(store.index(indexName).getAll())
    for (const entity of entities) {
      const updated = rewriteEntity(entity, findMappedId)
      if (updated) {
        store.put(updated)
        rewritten += 1
      }
    }
  }
  await rewriteRecentSentencesIn(transaction, findMappedId)
  return rewritten
}

function rewriteEntity(
  entity: UniversalEntity,
  findMappedId: FindMappedId,
): UniversalEntity | null {
  const props = { ...entity.props }
  let isChanged = false
  for (const key of TextKeys) {
    const text = props[key]
    if (typeof text !== 'string') {
      continue
    }
    const next = rewriteLegacyPaths(text, findMappedId)
    if (next !== text) {
      props[key] = next
      isChanged = true
    }
  }
  return isChanged ? { ...entity, props } : null
}

async function rewriteRecentSentencesIn(
  transaction: IDBTransaction,
  findMappedId: FindMappedId,
): Promise<void> {
  const store = transaction.objectStore(RecentSentenceQueue.storeName)
  for (let index = 0; index < RecentSentenceQueue.size; index += 1) {
    const slot = await awaitRequest<RecentSlot | null | undefined>(store.get(index))
    if (typeof slot?.value !== 'string') {
      continue
    }
    const value = rewriteLegacyPaths(slot.value, findMappedId)
    if (value !== slot.value) {
      store.put({ ...slot, value }, index)
    }
  }
}
