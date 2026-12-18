import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import type { NewUniversalRelation, UniversalRelation, UniversalRelationEnds } from './types'
import {
  addUniversalRelationIn,
  deleteUniversalRelationIn,
  readUniversalRelationIn,
  updateUniversalRelationIn,
} from './universalRelationTx'

export function createUniversalRelation(relation: NewUniversalRelation): Promise<string> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    addUniversalRelationIn(transaction, relation, new Date()),
  )
}

export function updateUniversalRelation(
  id: string,
  ends: UniversalRelationEnds,
): Promise<boolean> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    updateUniversalRelationIn(transaction, id, ends, new Date()),
  )
}

export function deleteUniversalRelation(id: string): Promise<boolean> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, (transaction) =>
    deleteUniversalRelationIn(transaction, id),
  )
}

export async function getUniversalRelation(id: string): Promise<UniversalRelation | null> {
  const db = await openNoemaDB()
  return readUniversalRelationIn(db.transaction(UNIVERSAL_ENTITIES_STORE), id)
}
