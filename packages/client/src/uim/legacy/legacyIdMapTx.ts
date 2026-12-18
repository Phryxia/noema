import { LEGACY_ID_MAP_STORE } from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { LegacyIdMapping, LegacyKind, LegacyReferenceTarget } from './types'

export async function getMappedIdIn(
  transaction: IDBTransaction,
  kind: LegacyKind,
  legacyId: number,
): Promise<string | undefined> {
  const mapping = await awaitRequest<LegacyIdMapping | undefined>(
    transaction.objectStore(LEGACY_ID_MAP_STORE).get([kind, legacyId]),
  )
  return mapping?.id
}

export function putMappingIn(transaction: IDBTransaction, mapping: LegacyIdMapping): void {
  transaction.objectStore(LEGACY_ID_MAP_STORE).put(mapping)
}

export async function resolveTargetIn(
  transaction: IDBTransaction,
  target: LegacyReferenceTarget | undefined,
): Promise<string | undefined> {
  if (!target) {
    return undefined
  }
  return getMappedIdIn(transaction, target.kind, target.legacyId)
}
