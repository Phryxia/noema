import {
  CommentTargetFlags,
  RELATION_CREATED_AT_KEY,
  RelationNameTargetFlags,
  UniversalRelationSpecs,
} from '../relation/consts'
import type { UniversalRelationType } from '../relation/types'
import { TextNodeSpecs } from '../text/consts'
import type { TextNodeKind } from '../text/types'
import type { UIMProps } from '../types'
import {
  addMemoryEdge,
  addMemoryNode,
  addMemoryWord,
  getMemoryNode,
  setMemoryProps,
} from './memoryGraph'
import type { MemoryGraph } from './memoryGraph'
import {
  addMapping,
  getMappedId,
  removePlaceholders,
  resolveOrPlaceholder,
} from './placeholderTx'
import type { LegacyConversionState } from './placeholderTx'
import type {
  LegacyConversionReport,
  LegacyRecords,
  LegacyRelation,
  LegacyTextRecord,
  LegacyTrieNode,
} from './types'
import { resolveLegacyRelationEnds, restoreLegacyWordValues } from './utils'

export function convertLegacyRecords(
  state: LegacyConversionState,
  records: LegacyRecords,
): LegacyConversionReport {
  const words = convertWords(state, records.trieNodes)
  const sentences = convertTexts(state, 'sentence', records.sentences)
  const documents = convertTexts(state, 'document', records.documents)
  const skippedRelationIds: number[] = []
  const relations = convertRelations(state, records.relations, skippedRelationIds)
  const missingTargets = state.placeholderIds.size
  removePlaceholders(state)
  return { words, sentences, documents, relations, skippedRelationIds, missingTargets }
}

function convertWords(state: LegacyConversionState, nodes: LegacyTrieNode[]): number {
  const values = restoreLegacyWordValues(nodes)
  let converted = 0
  for (const node of nodes) {
    const value = values.get(node.nodeId)
    if (!node.createdAt || !value || getMappedId(state, 'word', node.nodeId)) {
      continue
    }
    const id = addMemoryWord(state.graph, value, node.createdAt)
    stampModifiedAt(state.graph, id, node.modifiedAt)
    addMapping(state, { kind: 'word', legacyId: node.nodeId, id })
    converted += 1
  }
  return converted
}

function convertTexts(
  state: LegacyConversionState,
  kind: TextNodeKind,
  records: LegacyTextRecord[],
): number {
  const spec = TextNodeSpecs[kind]
  let converted = 0
  for (const { legacyId, text } of records) {
    if (!text.value || getMappedId(state, kind, legacyId)) {
      continue
    }
    const props: UIMProps = {
      [spec.flagKey]: true,
      value: text.value,
      [spec.createdAtKey]: text.createdAt.toISOString(),
    }
    if (text.source) {
      props.source = text.source
    }
    const { id } = addMemoryNode(state.graph, props)
    stampModifiedAt(state.graph, id, text.modifiedAt)
    addMapping(state, { kind, legacyId, id })
    converted += 1
  }
  return converted
}

function convertRelations(
  state: LegacyConversionState,
  relations: LegacyRelation[],
  skippedRelationIds: number[],
): number {
  let converted = 0
  for (const relation of relations) {
    if (getMappedId(state, 'relation', relation.relationId)) {
      continue
    }
    const id = convertRelation(state, relation)
    if (!id) {
      skippedRelationIds.push(relation.relationId)
      continue
    }
    addMapping(state, { kind: 'relation', legacyId: relation.relationId, id })
    converted += 1
  }
  return converted
}

function convertRelation(
  state: LegacyConversionState,
  relation: LegacyRelation,
): string | undefined {
  const ends = resolveLegacyRelationEnds(relation)
  if (!(relation.type in UniversalRelationSpecs) || !ends.from || !ends.to) {
    return undefined
  }
  const { graph } = state
  const spec = UniversalRelationSpecs[relation.type as UniversalRelationType]
  const from = getFlaggedNode(graph, resolveOrPlaceholder(state, ends.from), spec.fromFlags)
  const to = getFlaggedNode(graph, resolveOrPlaceholder(state, ends.to), spec.toFlags)
  const relationName = ends.relationName && resolveOrPlaceholder(state, ends.relationName)
  const comment = ends.comment && resolveOrPlaceholder(state, ends.comment)
  if (!from || !to || spec.hasRelationName !== (relationName !== undefined)) {
    return undefined
  }
  if (comment !== undefined && !spec.hasComment) {
    return undefined
  }
  const props: UIMProps = {
    type: relation.type,
    [RELATION_CREATED_AT_KEY]: relation.createdAt.toISOString(),
  }
  if (relationName !== undefined) {
    if (!getFlaggedNode(graph, relationName, RelationNameTargetFlags)) {
      return undefined
    }
    props.relationName = { id: relationName }
  }
  if (comment !== undefined) {
    if (!getFlaggedNode(graph, comment, CommentTargetFlags)) {
      return undefined
    }
    props.comment = { id: comment }
  }
  const { id } = addMemoryEdge(graph, from, to, props)
  stampModifiedAt(graph, id, relation.modifiedAt)
  return id
}

function getFlaggedNode(
  graph: MemoryGraph,
  id: string,
  flags: string[],
): ReturnType<typeof getMemoryNode> {
  const node = getMemoryNode(graph, id)
  return node && flags.some((flag) => node.props[flag] === true) ? node : undefined
}

function stampModifiedAt(graph: MemoryGraph, id: string, modifiedAt?: Date): void {
  const entity = graph.entities.get(id)
  if (entity && modifiedAt) {
    setMemoryProps(graph, entity, { modifiedAt: modifiedAt.toISOString() })
  }
}
