import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { findDocumentTitleIn } from '../uim/document/documentTx'
import { readTextIn } from '../uim/text/textNodeTx'
import type { ResolvedTitle } from './types'

export async function resolveDocumentTitleMap(
  documentIds: string[],
): Promise<Map<string, ResolvedTitle>> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE)
  const titles = await Promise.all(
    documentIds.map((documentId) => resolveTitleIn(transaction, documentId)),
  )
  return new Map(documentIds.map((documentId, index) => [documentId, titles[index]]))
}

async function resolveTitleIn(
  transaction: IDBTransaction,
  documentId: string,
): Promise<ResolvedTitle> {
  if (!(await readTextIn(transaction, 'document', documentId))) {
    return ''
  }
  const { title } = await findDocumentTitleIn(transaction, documentId)
  return title ? title.sentence.value : null
}
