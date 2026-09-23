import type { BiRelation, BiRelationEntry } from '../../biRelation/types'
import { resolveWordMap } from '../../qna/hydrateQnaEntries'

export async function hydrateBiRelations(
  biRelations: BiRelation[],
): Promise<BiRelationEntry[]> {
  const wordIds = new Set<number>()
  biRelations.forEach(({ wordId, inverseWordId }) => {
    wordIds.add(wordId)
    wordIds.add(inverseWordId)
  })
  const wordMap = await resolveWordMap(Array.from(wordIds))
  return biRelations.map((biRelation) => ({
    biRelationId: biRelation.biRelationId,
    word: wordMap.get(biRelation.wordId) ?? '',
    inverseWord: wordMap.get(biRelation.inverseWordId) ?? '',
    createdAt: biRelation.createdAt,
    modifiedAt: biRelation.modifiedAt,
  }))
}
