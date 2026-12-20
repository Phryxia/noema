import { openNoemaDB } from '../db/openNoemaDB'
import { recordDeletion } from '../statistic/statistic.service'
import { deleteUniversalRelation } from '../uim/relation/universalRelation.service'

export async function deleteRelation(relationId: string): Promise<void> {
  if (await deleteUniversalRelation(relationId)) {
    recordDeletion(await openNoemaDB(), 'relationCount')
  }
}
