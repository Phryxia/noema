import { openNoemaDB } from '../db/openNoemaDB'
import { findDocumentTitleIn } from '../uim/document/documentTx'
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
