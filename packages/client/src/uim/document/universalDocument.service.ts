import {
  RECENT_DOCUMENTS_STORE,
  RECENT_SENTENCES_STORE,
  UNIVERSAL_ENTITIES_STORE,
} from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { addUniversalDocumentIn, findDocumentTitleIn, saveDocumentTitleIn } from './documentTx'
import type {
  AddedUniversalDocument,
  SavedDocumentTitle,
  UniversalDocumentTitle,
} from './types'

const UniversalDocumentStoreNames = [
  UNIVERSAL_ENTITIES_STORE,
  RECENT_DOCUMENTS_STORE,
  RECENT_SENTENCES_STORE,
]

export function createUniversalDocument(
  title: string,
  value: string,
  source: string,
): Promise<AddedUniversalDocument> {
  return runWriteTransaction(UniversalDocumentStoreNames, (transaction) =>
    addUniversalDocumentIn(transaction, title, value, source, new Date()),
  )
}

export async function getUniversalDocumentTitle(
  documentId: string,
): Promise<UniversalDocumentTitle | null> {
  const db = await openNoemaDB()
  const { title } = await findDocumentTitleIn(
    db.transaction(UNIVERSAL_ENTITIES_STORE),
    documentId,
  )
  return title
}

export function saveUniversalDocumentTitle(
  documentId: string,
  title: string,
): Promise<SavedDocumentTitle> {
  return runWriteTransaction(UniversalDocumentStoreNames, (transaction) =>
    saveDocumentTitleIn(transaction, documentId, title, new Date()),
  )
}
