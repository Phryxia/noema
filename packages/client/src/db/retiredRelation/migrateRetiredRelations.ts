import { BI_RELATIONS_STORE, RELATIONS_STORE } from '../consts'
import { awaitRequest } from '../utils'
import { collectRequiredLabels } from './getReplacementLabel'
import { planRetiredRelationMigration } from './planRetiredRelationMigration'
import { checkIsStoredBiRelation, checkIsStoredRelation } from './readStoredFields'
import { addLegacyWord } from './legacyWordTx'

export async function migrateRetiredRelations(transaction: IDBTransaction): Promise<void> {
  const relationStore = transaction.objectStore(RELATIONS_STORE)
  const storedRelations = await awaitRequest<unknown[]>(relationStore.getAll())
  const storedBiRelations = await awaitRequest<unknown[]>(
    transaction.objectStore(BI_RELATIONS_STORE).getAll(),
  )
  const relations = storedRelations.filter(checkIsStoredRelation)
  const labelWordIds = new Map<string, number>()
  const createdAt = new Date()
  for (const label of collectRequiredLabels(relations)) {
    const { nodeId } = await addLegacyWord(transaction, label, createdAt)
    labelWordIds.set(label, nodeId)
  }
  const plan = planRetiredRelationMigration(
    relations,
    labelWordIds,
    storedBiRelations.filter(checkIsStoredBiRelation),
  )
  plan.removedIds.forEach((relationId) => relationStore.delete(relationId))
  plan.replaced.forEach((relation) => relationStore.put(relation))
  plan.added.forEach((relation) => relationStore.add(relation))
}
