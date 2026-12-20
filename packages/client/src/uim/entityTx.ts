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

export type EntityLinks = Partial<Record<'from' | 'to' | 'inlets' | 'outlets', string[]>>

export async function replaceEntityIn(
  transaction: IDBTransaction,
  id: string,
  props: UIMProps,
  links: EntityLinks,
): Promise<UniversalEntity> {
  const entity = await replacePropsIn(transaction, id, props)
  const linked = applyLinks(entity, links)
  await awaitRequest(transaction.objectStore(UNIVERSAL_ENTITIES_STORE).put(linked))
  return linked
}

function applyLinks(entity: UniversalEntity, links: EntityLinks): UniversalEntity {
  if (entity.type === 'edge') {
    return { ...entity, from: links.from?.[0] ?? entity.from, to: links.to?.[0] ?? entity.to }
  }
  return {
    ...entity,
    inlets: links.inlets ?? entity.inlets,
    outlets: links.outlets ?? entity.outlets,
  }
}

async function replacePropsIn(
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
