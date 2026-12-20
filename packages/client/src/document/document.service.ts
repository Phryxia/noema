import {
  RECENT_DOCUMENTS_STORE,
  RECENT_SENTENCES_STORE,
  UNIVERSAL_ENTITIES_STORE,
} from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { recordDeletion } from '../statistic/statistic.service'
import { RecentDocumentQueue } from '../uim/recent/consts'
import { listRecentSlotsIn, rewriteRecentSlotsIn } from '../uim/recent/recentQueueTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { deleteTextNodeIn, readTextIn } from '../uim/text/textNodeTx'
import { resolveDocumentTitleMap } from './resolveDocumentTitleMap'
import type { Document, RecentDocument, RecentDocumentSlot } from './types'

export const DocumentStoreNames = [
  UNIVERSAL_ENTITIES_STORE,
  RECENT_DOCUMENTS_STORE,
  RECENT_SENTENCES_STORE,
]

export async function deleteDocument(documentId: string): Promise<void> {
  const wasExisting = await runWriteTransaction(DocumentStoreNames, async (transaction) => {
    const isDeleted = await deleteTextNodeIn(transaction, 'document', documentId)
    await rewriteRecentSlotsIn(transaction, RecentDocumentQueue, documentId, () => null)
    return isDeleted
  })
  if (wasExisting) {
    recordDeletion(await openNoemaDB(), 'documentCount')
  }
}

export async function getDocument(documentId: string): Promise<Document | null> {
  const db = await openNoemaDB()
  const text = await readTextIn(db.transaction(DocumentStoreNames), 'document', documentId)
  if (!text) {
    return null
  }
  const { id, ...rest } = text
  return { documentId: id, ...rest }
}

export async function getRecentDocuments(): Promise<RecentDocument[]> {
  const slots = await runWriteTransaction(DocumentStoreNames, readRecentSlotsIn)
  const titleMap = await resolveDocumentTitleMap(slots.map((slot) => slot.documentId))
  return slots.map((slot) => ({ ...slot, title: titleMap.get(slot.documentId) || null }))
}

async function readRecentSlotsIn(transaction: IDBTransaction): Promise<RecentDocumentSlot[]> {
  const slots: RecentDocumentSlot[] = []
  for (const slot of await listRecentSlotsIn(transaction, RecentDocumentQueue)) {
    if (!(await readTextIn(transaction, 'document', slot.id))) {
      await rewriteRecentSlotsIn(transaction, RecentDocumentQueue, slot.id, () => null)
      continue
    }
    slots.push({ documentId: slot.id, createdAt: slot.createdAt })
  }
  return slots
}
