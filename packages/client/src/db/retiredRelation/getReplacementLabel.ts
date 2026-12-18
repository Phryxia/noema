import { PROPERTY_LABEL, SimilarityLabels } from './consts'
import type { StoredRelation } from './types'

export function getReplacementLabel(relation: StoredRelation): string | null {
  if (relation.type === 'UnaryProperty') {
    return PROPERTY_LABEL
  }
  if (relation.type !== 'BinarySimilarity' || typeof relation.similarity !== 'number') {
    return null
  }
  return SimilarityLabels.get(relation.similarity) ?? null
}

export function collectRequiredLabels(relations: StoredRelation[]): string[] {
  const labels = new Set<string>()
  relations.forEach((relation) => {
    const label = getReplacementLabel(relation)
    if (label) {
      labels.add(label)
    }
  })
  return Array.from(labels)
}
