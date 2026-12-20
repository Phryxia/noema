import { LEGACY_ID_MAP_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { getMappedIdIn } from './legacyIdMapTx'
import type { LegacyKind } from './types'

export async function getUniversalIdOfLegacy(
  kind: LegacyKind,
  legacyId: number,
): Promise<string | null> {
  const db = await openNoemaDB()
  const id = await getMappedIdIn(db.transaction(LEGACY_ID_MAP_STORE), kind, legacyId)
  return id ?? null
}
