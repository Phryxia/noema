import type {
  LegacyKind,
  LegacyReferenceTarget,
  LegacyRelation,
  LegacyRelationEnds,
  LegacyTrieNode,
} from './types'

export function restoreLegacyWordValues(nodes: LegacyTrieNode[]): Map<number, string> {
  const nodeById = new Map(nodes.map((node) => [node.nodeId, node]))
  const values = new Map<number, string>()

  function restore(nodeId: number): string {
    const cached = values.get(nodeId)
    if (cached !== undefined) {
      return cached
    }
    const node = nodeById.get(nodeId)
    if (!node) {
      return ''
    }
    const prefix = node.parentNodeId === undefined ? '' : restore(node.parentNodeId)
    values.set(nodeId, prefix + node.value)
    return prefix + node.value
  }

  nodes.forEach((node) => restore(node.nodeId))
  return values
}

export function resolveLegacyRelationEnds(relation: LegacyRelation): LegacyRelationEnds {
  const comment = relation.comment && target(relation.comment.type, relation.comment.id)
  switch (relation.type) {
    case 'NamedAssociation':
      return {
        from: target('word', relation.word1Id),
        to: target('word', relation.word2Id),
        relationName: target('word', relation.word3Id),
        comment,
      }
    case 'WordExplain':
      return {
        from: target('word', relation.wordId),
        to: target('sentence', relation.answer?.id),
        comment,
      }
    case 'DocumentToSentence':
    case 'DocumentTitle':
      return {
        from: target('document', relation.documentId),
        to: target('sentence', relation.sentenceId),
      }
    case 'SentenceToWord':
      return {
        from: target('sentence', relation.sentenceId),
        to: target('word', relation.wordId),
      }
    case 'Tag':
      return {
        from:
          relation.sentenceId === undefined
            ? target('document', relation.documentId)
            : target('sentence', relation.sentenceId),
        to: target('word', relation.wordId),
        comment,
      }
    default:
      return {}
  }
}

function target(kind: LegacyKind, legacyId?: number): LegacyReferenceTarget | undefined {
  return legacyId === undefined ? undefined : { kind, legacyId }
}
