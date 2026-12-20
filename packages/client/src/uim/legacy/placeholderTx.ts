import { addMemoryNode, removeMemoryEntity } from './memoryGraph'
import type { MemoryGraph } from './memoryGraph'
import type { LegacyIdMapping, LegacyKind, LegacyReferenceTarget } from './types'

export interface LegacyConversionState {
  graph: MemoryGraph
  mappedIds: Map<string, string>
  newMappings: LegacyIdMapping[]
  placeholderIds: Set<string>
}

const PlaceholderFlagKeys: Record<string, string> = {
  word: 'isWord',
  sentence: 'isSentence',
  document: 'isDocument',
}

export function createMappingKey(kind: LegacyKind, legacyId: number): string {
  return `${kind}:${legacyId}`
}

export function getMappedId(
  state: LegacyConversionState,
  kind: LegacyKind,
  legacyId: number,
): string | undefined {
  return state.mappedIds.get(createMappingKey(kind, legacyId))
}

export function addMapping(state: LegacyConversionState, mapping: LegacyIdMapping): void {
  state.mappedIds.set(createMappingKey(mapping.kind, mapping.legacyId), mapping.id)
  state.newMappings.push(mapping)
}

export function resolveOrPlaceholder(
  state: LegacyConversionState,
  target: LegacyReferenceTarget,
): string {
  const mappedId = getMappedId(state, target.kind, target.legacyId)
  if (mappedId && state.graph.entities.has(mappedId)) {
    return mappedId
  }
  const placeholder = addMemoryNode(
    state.graph,
    { [PlaceholderFlagKeys[target.kind]]: true },
    mappedId,
  )
  if (!mappedId) {
    addMapping(state, { kind: target.kind, legacyId: target.legacyId, id: placeholder.id })
  }
  state.placeholderIds.add(placeholder.id)
  return placeholder.id
}

export function removePlaceholders(state: LegacyConversionState): void {
  state.placeholderIds.forEach((id) => removeMemoryEntity(state.graph, id))
}
