import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { deleteEntityIn, replacePropsIn, searchEntitiesIn } from './entityTx'
import { runWriteTransaction } from './runWriteTransaction'
import type {
  NewUniversalEdge,
  UIMKeyType,
  UIMProps,
  UniversalEdge,
  UniversalEntity,
  UniversalNode,
} from './types'
import {
  addEdgeIn,
  addNodeIn,
  deleteEdgeIn,
  deleteNodeIn,
  getEntityIn,
  removePropsIn,
  setPropsIn,
} from './universalTx'

export async function getEntity(id: string): Promise<UniversalEntity | null> {
  const [entity] = await getEntities([id])
  return entity
}

export async function getEntities(ids: string[]): Promise<(UniversalEntity | null)[]> {
  if (!ids.length) {
    return []
  }
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE)
  const entities = await Promise.all(ids.map((id) => getEntityIn(transaction, id)))
  return entities.map((entity) => entity ?? null)
}

export async function getEntityType(id: string): Promise<UniversalEntity['type'] | null> {
  const entity = await getEntity(id)
  return entity?.type ?? null
}

export async function searchEntities(keyword: string): Promise<UniversalEntity[]> {
  const db = await openNoemaDB()
  return searchEntitiesIn(db.transaction(UNIVERSAL_ENTITIES_STORE), keyword)
}

export function replaceProps(id: string, props: UIMProps): Promise<UniversalEntity> {
  return writeEntities((transaction) => replacePropsIn(transaction, id, props))
}

export function deleteEntity(id: string): Promise<void> {
  return writeEntities((transaction) => deleteEntityIn(transaction, id))
}

export function createNode(props: UIMProps): Promise<UniversalNode> {
  return writeEntities((transaction) => addNodeIn(transaction, props))
}

export function createEdge(edge: NewUniversalEdge): Promise<UniversalEdge> {
  return writeEntities((transaction) => addEdgeIn(transaction, edge))
}

export function setProps(id: string, props: UIMProps): Promise<UniversalEntity> {
  return writeEntities((transaction) => setPropsIn(transaction, id, props))
}

export function removeProps(id: string, keys: UIMKeyType[]): Promise<UniversalEntity> {
  return writeEntities((transaction) => removePropsIn(transaction, id, keys))
}

export function deleteEdge(id: string): Promise<void> {
  return writeEntities((transaction) => deleteEdgeIn(transaction, id))
}

export function deleteNode(id: string): Promise<void> {
  return writeEntities((transaction) => deleteNodeIn(transaction, id))
}

function writeEntities<TResult>(
  write: (transaction: IDBTransaction) => Promise<TResult>,
): Promise<TResult> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, write)
}
