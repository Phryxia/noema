import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { addTextNodeIn, deleteTextNodeIn, readTextIn, updateTextNodeIn } from './textNodeTx'
import type { TextNodeKind, UniversalText } from './types'

export function createUniversalText(
  kind: TextNodeKind,
  value: string,
  source: string,
): Promise<string> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    addTextNodeIn(transaction, kind, value, source, new Date()),
  )
}

export function updateUniversalText(
  kind: TextNodeKind,
  id: string,
  value: string,
  source: string,
): Promise<boolean> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    updateTextNodeIn(transaction, kind, id, value, source, new Date()),
  )
}

export function deleteUniversalText(kind: TextNodeKind, id: string): Promise<boolean> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    deleteTextNodeIn(transaction, kind, id),
  )
}

export async function getUniversalText(
  kind: TextNodeKind,
  id: string,
): Promise<UniversalText | null> {
  const db = await openNoemaDB()
  return readTextIn(db.transaction(UNIVERSAL_ENTITIES_STORE), kind, id)
}
