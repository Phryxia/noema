import { openNoemaDB } from '../../db/openNoemaDB'
import { recordCreation, recordDeletion } from '../../statistic/statistic.service'
import { submitTags, TagStoreNames } from '../../tag/submitTags'
import type { TagEntry, TagResult } from '../../tag/types'
import { addUniversalDocumentIn, saveDocumentTitleIn } from '../../uim/document/documentTx'
import { updateTextNodeIn } from '../../uim/text/textNodeTx'
import { checkIsBodyChanged } from '../../writer/checkIsBodyChanged'
import { DocumentStoreNames } from '../document.service'
import type { Document } from '../types'

export interface DocumentDraft {
  title: string
  value: string
  source: string
  tags: string[]
}

interface DocumentCounts {
  createdDocuments: number
  createdSentences: number
  createdRelations: number
  deletedRelations: number
}

const DocumentWriteStoreNames = Array.from(new Set(DocumentStoreNames.concat(TagStoreNames)))

export async function submitDocument(
  document: Document | undefined,
  initialTitle: string,
  tags: TagEntry[],
  draft: DocumentDraft,
): Promise<TagResult[]> {
  const counts: DocumentCounts = {
    createdDocuments: 0,
    createdSentences: 0,
    createdRelations: 0,
    deletedRelations: 0,
  }
  const results = await submitTags(
    DocumentWriteStoreNames,
    tags,
    draft.tags,
    async (transaction) => ({
      type: 'document',
      id: await saveDocumentIn(transaction, document, initialTitle, draft, counts),
    }),
  )
  await recordDocumentCounts(counts)
  return results
}

async function saveDocumentIn(
  transaction: IDBTransaction,
  document: Document | undefined,
  initialTitle: string,
  draft: DocumentDraft,
  counts: DocumentCounts,
): Promise<string> {
  const now = new Date()
  if (!document) {
    const { title, value, source } = draft
    const added = await addUniversalDocumentIn(transaction, title, value, source, now)
    counts.createdDocuments += 1
    counts.createdSentences += 1
    counts.createdRelations += 1
    return added.documentId
  }
  const { documentId } = document
  const isTitleChanged = draft.title !== initialTitle
  if (isTitleChanged) {
    const saved = await saveDocumentTitleIn(transaction, documentId, draft.title, now)
    counts.createdSentences += saved.createdSentences
    counts.createdRelations += saved.createdRelations
    counts.deletedRelations += saved.deletedRelations
  }
  if (isTitleChanged || checkIsBodyChanged(draft, document)) {
    await updateTextNodeIn(transaction, 'document', documentId, draft.value, draft.source, now)
  }
  return documentId
}

async function recordDocumentCounts(counts: DocumentCounts): Promise<void> {
  const db = await openNoemaDB()
  if (counts.createdDocuments) {
    recordCreation(db, 'documentCount', counts.createdDocuments)
  }
  if (counts.deletedRelations) {
    recordDeletion(db, 'relationCount', counts.deletedRelations)
  }
  if (counts.createdSentences) {
    recordCreation(db, 'sentenceCount', counts.createdSentences)
  }
  if (counts.createdRelations) {
    recordCreation(db, 'relationCount', counts.createdRelations)
  }
}
