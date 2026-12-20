import { getUniversalRelationIdsOf } from '../uim/relation/universalRelation.service'
import type { WordOrSentence } from './types'

export async function countReferencingRelations(ref: WordOrSentence): Promise<number> {
  const relationIds = await getUniversalRelationIdsOf(ref.id)
  return relationIds.length
}
