import { BI_RELATIONS_STORE, RELATIONS_STORE } from '../db/consts'
import { RetiredRelationTypes } from '../db/retiredRelation/consts'
import { collectRequiredLabels } from '../db/retiredRelation/getReplacementLabel'
import { planRetiredRelationMigration } from '../db/retiredRelation/planRetiredRelationMigration'
import {
  checkIsStoredBiRelation,
  checkIsStoredRelation,
} from '../db/retiredRelation/readStoredFields'
import { DATE_TAG } from './consts'
import { ensureBackupWord } from './ensureBackupWord'
import type { BackupEntry } from './types'

export function upgradeRetiredRelations(
  stores: Record<string, BackupEntry[]>,
  exportedAt: string,
): void {
  const entries = stores[RELATIONS_STORE] ?? []
  const relations = entries.map((entry) => entry.value).filter(checkIsStoredRelation)
  if (!relations.some((relation) => RetiredRelationTypes.has(relation.type))) {
    return
  }
  const labelWordIds = new Map<string, number>()
  collectRequiredLabels(relations).forEach((label) => {
    labelWordIds.set(label, ensureBackupWord(stores, label, { [DATE_TAG]: exportedAt }))
  })
  const biRelations = (stores[BI_RELATIONS_STORE] ?? [])
    .map((entry) => entry.value)
    .filter(checkIsStoredBiRelation)
  const plan = planRetiredRelationMigration(relations, labelWordIds, biRelations)
  const removedIds = new Set(plan.removedIds)
  const replaced = new Map(plan.replaced.map((relation) => [relation.relationId, relation]))
  const kept = entries
    .filter((entry) => !removedIds.has(readRelationId(entry)))
    .map((entry) => {
      const relation = replaced.get(readRelationId(entry))
      return relation ? { key: entry.key, value: relation } : entry
    })
  const nextKey = Math.max(0, ...entries.map(readRelationId)) + 1
  const added = plan.added.map((relation, index): BackupEntry => {
    const relationId = nextKey + index
    return { key: relationId, value: { ...relation, relationId } }
  })
  stores[RELATIONS_STORE] = kept.concat(added)
}

function readRelationId(entry: BackupEntry): number {
  return checkIsStoredRelation(entry.value) ? entry.value.relationId : -1
}
