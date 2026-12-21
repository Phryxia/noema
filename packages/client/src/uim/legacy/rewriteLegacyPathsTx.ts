import {
  LEGACY_ID_MAP_STORE,
  UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
  UNIVERSAL_ENTITIES_STORE,
  UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
} from '../../db/consts'
import { DbSteps } from '../../db/progress/consts'
import { runChunksWithProgress, showDbStep } from '../../db/progress/dbProgress'
import { awaitRequest } from '../../db/utils'
import { RecentSentenceQueue } from '../recent/consts'
import type { RecentSlot } from '../recent/recentQueueTx'
import type { UniversalEntity } from '../types'
import { readUniversalWordIn } from '../word/readWordTx'
import { findUniversalWordIdIn } from '../word/universalWordTx'
import { createMappingKey } from './placeholderTx'
import { rewriteLegacyPaths } from './rewriteLegacyPaths'
import type { FindMappedId } from './rewriteLegacyPaths'
import { listWordPathValues, rewriteWordPaths } from './rewriteWordPaths'
import type { LegacyIdMapping } from './types'

type RewriteText = (text: string) => string

interface RecentTextSlot {
  index: number
  slot: RecentSlot
}

const TextIndexNames = [
  UNIVERSAL_SENTENCE_CREATED_AT_INDEX,
  UNIVERSAL_DOCUMENT_CREATED_AT_INDEX,
]
const TextKeys = ['value', 'source']

export async function rewriteLegacyPathsIn(transaction: IDBTransaction): Promise<number> {
  showDbStep(DbSteps.rewriteLinks)
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const entities: UniversalEntity[] = []
  for (const indexName of TextIndexNames) {
    entities.push(...(await awaitRequest<UniversalEntity[]>(store.index(indexName).getAll())))
  }
  const slots = await listRecentTextSlotsIn(transaction)
  const texts = [...entities.flatMap(listTexts), ...slots.map(({ slot }) => slot.value ?? '')]
  const rewriteText = await createRewriteTextIn(transaction, texts)
  let rewritten = 0
  for (const entity of entities) {
    const updated = rewriteEntity(entity, rewriteText)
    if (updated) {
      store.put(updated)
      rewritten += 1
    }
  }
  const slotStore = transaction.objectStore(RecentSentenceQueue.storeName)
  for (const { index, slot } of slots) {
    const value = rewriteText(slot.value ?? '')
    if (value !== slot.value) {
      slotStore.put({ ...slot, value }, index)
    }
  }
  return rewritten
}

async function createRewriteTextIn(
  transaction: IDBTransaction,
  texts: string[],
): Promise<RewriteText> {
  const mappings = await awaitRequest<LegacyIdMapping[]>(
    transaction.objectStore(LEGACY_ID_MAP_STORE).getAll(),
  )
  const mappedIds = new Map(
    mappings.map(({ kind, legacyId, id }) => [createMappingKey(kind, legacyId), id]),
  )
  const findMappedId: FindMappedId = (kind, legacyId) =>
    mappedIds.get(createMappingKey(kind, legacyId))
  const wordIds = new Map<string, string>()
  const values = Array.from(new Set(texts.flatMap(listWordPathValues)))
  await runChunksWithProgress(DbSteps.rewriteLinks, values, async (chunk) => {
    for (const value of chunk) {
      if (await readUniversalWordIn(transaction, value)) {
        continue
      }
      const wordId = await findUniversalWordIdIn(transaction, value)
      if (wordId) {
        wordIds.set(value, wordId)
      }
    }
  })
  return (text) =>
    rewriteWordPaths(
      rewriteLegacyPaths(text, findMappedId, checkIsOwnAddress),
      (value) => wordIds.get(value),
      checkIsOwnAddress,
    )
}

function checkIsOwnAddress(address: string): boolean {
  try {
    return new URL(address).host === globalThis.location?.host
  } catch {
    return false
  }
}

function listTexts(entity: UniversalEntity): string[] {
  return TextKeys.map((key) => entity.props[key]).filter((text) => typeof text === 'string')
}

function rewriteEntity(
  entity: UniversalEntity,
  rewriteText: RewriteText,
): UniversalEntity | null {
  const props = { ...entity.props }
  let isChanged = false
  for (const key of TextKeys) {
    const text = props[key]
    if (typeof text !== 'string') {
      continue
    }
    const next = rewriteText(text)
    if (next !== text) {
      props[key] = next
      isChanged = true
    }
  }
  return isChanged ? { ...entity, props } : null
}

async function listRecentTextSlotsIn(transaction: IDBTransaction): Promise<RecentTextSlot[]> {
  const store = transaction.objectStore(RecentSentenceQueue.storeName)
  const slots: RecentTextSlot[] = []
  for (let index = 0; index < RecentSentenceQueue.size; index += 1) {
    const slot = await awaitRequest<RecentSlot | null | undefined>(store.get(index))
    if (typeof slot?.value === 'string') {
      slots.push({ index, slot })
    }
  }
  return slots
}
