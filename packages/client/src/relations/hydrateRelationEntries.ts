import { computeRelationExpression } from './computeRelationExpression'
import type {
  ExpressionToken,
  RefKind,
  RelationEntry,
  ResolvedRefToken,
  ResolvedToken,
} from './types'
import { getInverseWordMap } from '../biRelation/biRelation.service'
import { resolveDocumentTitleMap } from '../document/resolveDocumentTitleMap'
import type { ResolvedTitle } from '../document/types'
import { resolveWordMap } from '../qna/hydrateQnaEntries'
import { VALUE_PREVIEW_LENGTH } from '../recent/consts'
import { createPreview } from '../recent/utils'
import type { Relation } from '../relation/types'
import { resolveSentenceMap } from '../sentence/resolveSentenceMap'

interface ResolvedMaps {
  word: Map<string, string>
  sentence: Map<string, string>
  document: Map<string, ResolvedTitle>
  inverse: Map<string, string[]>
}

export async function hydrateRelationEntries(relations: Relation[]): Promise<RelationEntry[]> {
  const expressions = relations.map(computeRelationExpression)
  const refs = expressions.flat().flatMap(getTokenRefs)
  const [word, sentence, document, inverse] = await Promise.all([
    resolveWordMap(collectIds(refs, 'word')),
    resolveSentenceMap(collectIds(refs, 'sentence')),
    resolveDocumentTitleMap(collectIds(refs, 'document')),
    getInverseWordMap(collectRelationNameIds(refs)),
  ])
  const maps: ResolvedMaps = { word, sentence, document, inverse }
  return relations.map((relation, index) => ({
    id: relation.relationId,
    type: relation.type,
    createdAt: relation.createdAt,
    expression: expressions[index].map((token) => resolveToken(token, maps)),
  }))
}

interface Ref {
  kind: RefKind
  id: string
  isRelationName?: boolean
}

function getTokenRefs(token: ExpressionToken): Ref[] {
  if (token.kind === 'text') {
    return []
  }
  if (token.kind === 'extraction') {
    return [token.child, token.parent]
  }
  if (token.kind === 'tag') {
    return [token.target, token.word]
  }
  return [token]
}

function collectIds(refs: Ref[], kind: RefKind): string[] {
  const ids = new Set<string>()
  for (const ref of refs) {
    if (ref.kind === kind) {
      ids.add(ref.id)
    }
  }
  return Array.from(ids)
}

function collectRelationNameIds(refs: Ref[]): string[] {
  return collectIds(
    refs.filter((ref) => ref.isRelationName),
    'word',
  )
}

function resolveToken(token: ExpressionToken, maps: ResolvedMaps): ResolvedToken {
  if (token.kind === 'text') {
    return token
  }
  if (token.kind === 'extraction') {
    return {
      kind: 'extraction',
      child: resolveRef(token.child, maps),
      parent: resolveRef(token.parent, maps),
    }
  }
  if (token.kind === 'tag') {
    return {
      kind: 'tag',
      target: resolveRef(token.target, maps),
      word: resolveRef(token.word, maps),
    }
  }
  return resolveRef(token, maps)
}

function resolveRef(ref: Ref, maps: ResolvedMaps): ResolvedRefToken {
  if (ref.kind === 'word') {
    return resolveWordRef(ref, maps)
  }
  if (ref.kind === 'sentence') {
    return { ...ref, value: maps.sentence.get(ref.id) ?? '' }
  }
  const title = maps.document.get(ref.id)
  if (title === null) {
    return { ...ref, value: '', isUntitled: true }
  }
  return { ...ref, value: createPreview(title ?? '', VALUE_PREVIEW_LENGTH) }
}

function resolveWordRef(ref: Ref, maps: ResolvedMaps): ResolvedRefToken {
  const value = maps.word.get(ref.id) ?? ''
  const inverses = ref.isRelationName ? maps.inverse.get(ref.id) : undefined
  if (!inverses?.length) {
    return { ...ref, value }
  }
  return { ...ref, value, inverses }
}
