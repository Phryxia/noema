import { UNIVERSAL_ENTITIES_STORE } from '../../db/consts'
import { awaitRequest } from '../../db/utils'
import type { UniversalNode } from '../types'
import { createEntityId } from '../utils'
import { getMappedIdIn, putMappingIn } from './legacyIdMapTx'
import type { LegacyReferenceTarget } from './types'

const PlaceholderFlagKeys: Record<string, string> = {
  word: 'isWord',
  sentence: 'isSentence',
  document: 'isDocument',
}

export async function resolveOrPlaceholderIn(
  transaction: IDBTransaction,
  target: LegacyReferenceTarget,
  placeholderIds: Set<string>,
): Promise<string> {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  const mappedId = await getMappedIdIn(transaction, target.kind, target.legacyId)
  if (mappedId && (await awaitRequest<number>(store.count(mappedId)))) {
    return mappedId
  }
  const id = mappedId ?? createEntityId()
  const placeholder: UniversalNode = {
    id,
    type: 'node',
    props: { [PlaceholderFlagKeys[target.kind]]: true },
    inlets: [],
    outlets: [],
  }
  store.put(placeholder)
  if (!mappedId) {
    putMappingIn(transaction, { kind: target.kind, legacyId: target.legacyId, id })
  }
  placeholderIds.add(id)
  return id
}

export function removePlaceholdersIn(
  transaction: IDBTransaction,
  placeholderIds: Set<string>,
): void {
  const store = transaction.objectStore(UNIVERSAL_ENTITIES_STORE)
  placeholderIds.forEach((id) => store.delete(id))
}
