import { getEntity } from '../universal.service'
import { getUniversalIdOfLegacy } from './legacy.service'
import type { LegacyKind } from './types'

const LEGACY_ID_PATTERN = /^\d+$/

export async function findLegacyRedirectId(
  kind: LegacyKind,
  id: string,
): Promise<string | null> {
  if (!LEGACY_ID_PATTERN.test(id)) {
    return null
  }
  if (await getEntity(id)) {
    return null
  }
  return getUniversalIdOfLegacy(kind, Number(id))
}
