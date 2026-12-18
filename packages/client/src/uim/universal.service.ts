import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { awaitTransaction } from '../db/utils'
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

async function writeEntities<TResult>(
  write: (transaction: IDBTransaction) => Promise<TResult>,
): Promise<TResult> {
  const db = await openNoemaDB()
  const transaction = db.transaction(UNIVERSAL_ENTITIES_STORE, 'readwrite')
  const completion = awaitTransaction(transaction)
  try {
    const result = await write(transaction)
    await completion
    return result
  } catch (error) {
    completion.catch(() => undefined)
    abortIfActive(transaction)
    throw error
  }
}

function abortIfActive(transaction: IDBTransaction): void {
  try {
    transaction.abort()
  } catch {
    return
  }
}
