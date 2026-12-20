import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { openNoemaDB } from '../db/openNoemaDB'
import { deleteEntityIn, replaceEntityIn, searchEntitiesIn } from './entityTx'
import type { EntityLinks } from './entityTx'
import { runWriteTransaction } from './runWriteTransaction'
import type {
  NewUniversalEdge,
  UIMProps,
  UniversalEdge,
  UniversalEntity,
  UniversalNode,
} from './types'
import { addEdgeIn, addNodeIn, getEntityIn } from './universalTx'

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

export async function searchEntities(keyword: string): Promise<UniversalEntity[]> {
  const db = await openNoemaDB()
  return searchEntitiesIn(db.transaction(UNIVERSAL_ENTITIES_STORE), keyword)
}

export function replaceEntity(
  id: string,
  props: UIMProps,
  links: EntityLinks,
): Promise<UniversalEntity> {
  return writeEntities((transaction) => replaceEntityIn(transaction, id, props, links))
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

function writeEntities<TResult>(
  write: (transaction: IDBTransaction) => Promise<TResult>,
): Promise<TResult> {
  return runWriteTransaction(UNIVERSAL_ENTITIES_STORE, write)
}
