import { BI_RELATIONS_STORE } from '../../db/consts'
import { DbSteps } from '../../db/progress/consts'
import { showDbStep } from '../../db/progress/dbProgress'
import { awaitRequest } from '../../db/utils'
import { RecentDocumentQueue, RecentSentenceQueue, RecentWordQueue } from '../recent/consts'
import type { RecentQueue, RecentSlot } from '../recent/recentQueueTx'
import { getMappedIdIn } from './legacyIdMapTx'
import type { LegacyKind, LegacySideConversionReport } from './types'

interface LegacyRecentSlot {
  nodeId?: number
  sentenceId?: number
  documentId?: number
  value?: string
  createdAt: Date
}

interface StoredBiRelation {
  biRelationId: number
  wordId: number | string
  inverseWordId: number | string
}

interface RecentConversion {
  queue: RecentQueue
  kind: LegacyKind
  legacyKey: 'nodeId' | 'sentenceId' | 'documentId'
}

const RecentConversions: RecentConversion[] = [
  { queue: RecentWordQueue, kind: 'word', legacyKey: 'nodeId' },
  { queue: RecentSentenceQueue, kind: 'sentence', legacyKey: 'sentenceId' },
  { queue: RecentDocumentQueue, kind: 'document', legacyKey: 'documentId' },
]

export async function convertLegacySideStoresIn(
  transaction: IDBTransaction,
): Promise<LegacySideConversionReport> {
  showDbStep(DbSteps.moveSideStores)
  let recentSlots = 0
  for (const conversion of RecentConversions) {
    recentSlots += await convertRecentQueueIn(transaction, conversion)
  }
  const unmappedBiRelationIds: number[] = []
  const biRelations = await convertBiRelationsIn(transaction, unmappedBiRelationIds)
  return { recentSlots, biRelations, unmappedBiRelationIds }
}

async function convertRecentQueueIn(
  transaction: IDBTransaction,
  { queue, kind, legacyKey }: RecentConversion,
): Promise<number> {
  const store = transaction.objectStore(queue.storeName)
  let converted = 0
  for (let index = 0; index < queue.size; index += 1) {
    const slot = await awaitRequest<LegacyRecentSlot | null | undefined>(store.get(index))
    const legacyId = slot?.[legacyKey]
    if (!slot || legacyId === undefined) {
      continue
    }
    const id = await getMappedIdIn(transaction, kind, legacyId)
    store.put(id ? createSlot(id, slot) : null, index)
    converted += 1
  }
  return converted
}

function createSlot(id: string, { value, createdAt }: LegacyRecentSlot): RecentSlot {
  return value === undefined ? { id, createdAt } : { id, value, createdAt }
}

async function convertBiRelationsIn(
  transaction: IDBTransaction,
  unmappedBiRelationIds: number[],
): Promise<number> {
  const store = transaction.objectStore(BI_RELATIONS_STORE)
  const biRelations = await awaitRequest<StoredBiRelation[]>(store.getAll())
  let converted = 0
  for (const biRelation of biRelations) {
    const { wordId, inverseWordId } = biRelation
    if (typeof wordId !== 'number' || typeof inverseWordId !== 'number') {
      continue
    }
    const mappedWordId = await getMappedIdIn(transaction, 'word', wordId)
    const mappedInverseWordId = await getMappedIdIn(transaction, 'word', inverseWordId)
    if (!mappedWordId || !mappedInverseWordId) {
      unmappedBiRelationIds.push(biRelation.biRelationId)
      continue
    }
    store.put({ ...biRelation, wordId: mappedWordId, inverseWordId: mappedInverseWordId })
    converted += 1
  }
  return converted
}
