import { LEGACY_ID_MAP_STORE } from '../../db/consts'
import { openNoemaDB } from '../../db/openNoemaDB'
import { runWriteTransaction } from '../runWriteTransaction'
import { LegacyConversionStoreNames } from './consts'
import { convertLegacyDataIn } from './convertLegacyTx'
import { getMappedIdIn } from './legacyIdMapTx'
import type { LegacyConversionReport, LegacyKind } from './types'

export function convertLegacyData(): Promise<LegacyConversionReport> {
  return runWriteTransaction(LegacyConversionStoreNames, convertLegacyDataIn)
}

export async function getUniversalIdOfLegacy(
  kind: LegacyKind,
  legacyId: number,
): Promise<string | null> {
  const db = await openNoemaDB()
  const id = await getMappedIdIn(db.transaction(LEGACY_ID_MAP_STORE), kind, legacyId)
  return id ?? null
}
