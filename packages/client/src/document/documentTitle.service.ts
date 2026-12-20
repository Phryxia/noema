import { openNoemaDB } from '../db/openNoemaDB'
import { recordCreation, recordDeletion } from '../statistic/statistic.service'
import { findDocumentTitleIn, saveDocumentTitleIn } from '../uim/document/documentTx'
import { runWriteTransaction } from '../uim/runWriteTransaction'
import { DocumentStoreNames } from './document.service'
import type { DocumentTitleEntry } from './types'

export async function getDocumentTitle(documentId: string): Promise<DocumentTitleEntry | null> {
  const db = await openNoemaDB()
  const { title } = await findDocumentTitleIn(db.transaction(DocumentStoreNames), documentId)
  if (!title) {
    return null
  }
  const { id, ...rest } = title.sentence
  return { relationId: title.relationId, sentence: { sentenceId: id, ...rest } }
}

export async function saveDocumentTitle(documentId: string, title: string): Promise<void> {
  const saved = await runWriteTransaction(DocumentStoreNames, (transaction) =>
    saveDocumentTitleIn(transaction, documentId, title, new Date()),
  )
  const db = await openNoemaDB()
  if (saved.deletedRelations) {
    recordDeletion(db, 'relationCount', saved.deletedRelations)
  }
  if (saved.createdSentences) {
    recordCreation(db, 'sentenceCount', saved.createdSentences)
  }
  if (saved.createdRelations) {
    recordCreation(db, 'relationCount', saved.createdRelations)
  }
}
