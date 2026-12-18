import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { findDuplicateNamedAssociationIdIn, listRelationIdsOfIn } from './relationLookupTx'
import type { RelationSide } from './relationEndsTx'
import { listRelationsBySideIn } from './relationEndsTx'
import type {
  NewUniversalRelation,
  UniversalRelation,
  UniversalRelationEnds,
  UniversalRelationType,
} from './types'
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

export async function getUniversalRelationsBySide(
  nodeId: string,
  side: RelationSide,
  type: UniversalRelationType,
): Promise<UniversalRelation[]> {
  const db = await openNoemaDB()
  return listRelationsBySideIn(db.transaction(UNIVERSAL_ENTITIES_STORE), nodeId, side, type)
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

export async function getUniversalRelationIdsOf(nodeId: string): Promise<string[]> {
  const db = await openNoemaDB()
  return listRelationIdsOfIn(db.transaction(UNIVERSAL_ENTITIES_STORE), nodeId)
}

export async function findDuplicateNamedAssociationId(
  ends: UniversalRelationEnds,
  excludeRelationId?: string,
): Promise<string | null> {
  if (ends.relationName === undefined) {
    return null
  }
  const db = await openNoemaDB()
  return findDuplicateNamedAssociationIdIn(
    db.transaction(UNIVERSAL_ENTITIES_STORE),
    ends.from,
    ends.to,
    ends.relationName,
    excludeRelationId,
  )
}
