import { UNIVERSAL_ENTITIES_STORE } from '../db/consts'
import { awaitRequest } from '../db/utils'
import type { UIMProps, UniversalEntity } from './types'
import {
  deleteEdgeIn,
  deleteNodeIn,
  getEntityIn,
  removePropsIn,
  setPropsIn,
} from './universalTx'

export async function replacePropsIn(
  transaction: IDBTransaction,
  id: string,
  props: UIMProps,
): Promise<UniversalEntity> {
  const entity = await getEntityIn(transaction, id)
  if (!entity) {
    throw new Error(`존재하지 않는 개체: ${id}`)
  }
  const removedKeys = Object.keys(entity.props).filter((key) => !(key in props))
  if (removedKeys.length) {
    await removePropsIn(transaction, id, removedKeys)
  }
  return setPropsIn(transaction, id, props)
}

export async function deleteEntityIn(transaction: IDBTransaction, id: string): Promise<void> {
  const entity = await getEntityIn(transaction, id)
  if (!entity) {
    throw new Error(`존재하지 않는 개체: ${id}`)
  }
  if (entity.type === 'edge') {
    await deleteEdgeIn(transaction, id)
    return
  }
  await deleteNodeIn(transaction, id)
}

export async function searchEntitiesIn(
  transaction: IDBTransaction,
  keyword: string,
): Promise<UniversalEntity[]> {
  if (!keyword) {
    return []
  }
  const entities = await awaitRequest<UniversalEntity[]>(
    transaction.objectStore(UNIVERSAL_ENTITIES_STORE).getAll(),
  )
  return entities.filter((entity) => checkMatchesKeyword(entity, keyword))
}

function checkMatchesKeyword(entity: UniversalEntity, keyword: string): boolean {
  if (entity.id === keyword) {
    return true
  }
  return Object.values(entity.props).some(
    (value) => typeof value === 'string' && value.includes(keyword),
  )
}
