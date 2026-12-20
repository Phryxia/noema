import type { UIMProps, UniversalEdge } from '../types'
import {
  addEdgeIn,
  deleteEdgeIn,
  getEntityIn,
  removePropsIn,
  rewireEdgeIn,
  setPropsIn,
} from '../universalTx'
import { checkIsUIMReference } from '../utils'
import {
  CommentTargetFlags,
  RELATION_CREATED_AT_KEY,
  RelationNameTargetFlags,
  UniversalRelationSpecs,
} from './consts'
import type {
  NewUniversalRelation,
  UniversalRelation,
  UniversalRelationEnds,
  UniversalRelationSpec,
  UniversalRelationType,
} from './types'

export async function addUniversalRelationIn(
  transaction: IDBTransaction,
  relation: NewUniversalRelation,
  createdAt: Date,
): Promise<string> {
  const spec = UniversalRelationSpecs[relation.type]
  const [references] = await Promise.all([
    buildReferencePropsIn(transaction, spec, relation),
    assertFlaggedIn(transaction, relation.from, spec.fromFlags),
    assertFlaggedIn(transaction, relation.to, spec.toFlags),
  ])
  const props: UIMProps = {
    type: relation.type,
    [RELATION_CREATED_AT_KEY]: createdAt.toISOString(),
    ...references,
  }
  const edge = await addEdgeIn(transaction, { from: relation.from, to: relation.to, props })
  return edge.id
}

export async function updateUniversalRelationIn(
  transaction: IDBTransaction,
  id: string,
  ends: UniversalRelationEnds,
  modifiedAt: Date,
): Promise<boolean> {
  const edge = await getRelationEdgeIn(transaction, id)
  if (!edge) {
    return false
  }
  const spec = UniversalRelationSpecs[edge.props.type as UniversalRelationType]
  if (ends.from !== edge.from) {
    await assertFlaggedIn(transaction, ends.from, spec.fromFlags)
  }
  if (ends.to !== edge.to) {
    await assertFlaggedIn(transaction, ends.to, spec.toFlags)
  }
  const references = await buildReferencePropsIn(transaction, spec, ends)
  if (ends.from !== edge.from || ends.to !== edge.to) {
    await rewireEdgeIn(transaction, id, ends.from, ends.to)
  }
  await setPropsIn(transaction, id, { ...references, modifiedAt: modifiedAt.toISOString() })
  if (!references.comment) {
    await removePropsIn(transaction, id, ['comment'])
  }
  return true
}

export async function deleteUniversalRelationIn(
  transaction: IDBTransaction,
  id: string,
): Promise<boolean> {
  if (!(await getRelationEdgeIn(transaction, id))) {
    return false
  }
  await deleteEdgeIn(transaction, id)
  return true
}

export async function readUniversalRelationIn(
  transaction: IDBTransaction,
  id: string,
): Promise<UniversalRelation | null> {
  const edge = await getRelationEdgeIn(transaction, id)
  return edge ? toUniversalRelation(edge) : null
}

export function toUniversalRelation(edge: UniversalEdge): UniversalRelation {
  const { props } = edge
  const relation: UniversalRelation = {
    id: edge.id,
    type: props.type as UniversalRelationType,
    from: edge.from,
    to: edge.to,
    createdAt: new Date(String(props[RELATION_CREATED_AT_KEY])),
  }
  if (typeof props.modifiedAt === 'string') {
    relation.modifiedAt = new Date(props.modifiedAt)
  }
  if (checkIsUIMReference(props.relationName)) {
    relation.relationName = props.relationName.id
  }
  if (checkIsUIMReference(props.comment)) {
    relation.comment = props.comment.id
  }
  return relation
}

export async function getRelationEdgeIn(
  transaction: IDBTransaction,
  id: string,
): Promise<UniversalEdge | undefined> {
  const entity = await getEntityIn(transaction, id)
  return entity?.type === 'edge' && checkIsRelationEdge(entity) ? entity : undefined
}

export function checkIsRelationEdge(edge: UniversalEdge): boolean {
  return (
    typeof edge.props[RELATION_CREATED_AT_KEY] === 'string' &&
    String(edge.props.type) in UniversalRelationSpecs
  )
}

async function buildReferencePropsIn(
  transaction: IDBTransaction,
  spec: UniversalRelationSpec,
  { relationName, comment }: UniversalRelationEnds,
): Promise<UIMProps> {
  const props: UIMProps = {}
  if (spec.hasRelationName !== (relationName !== undefined)) {
    throw new Error('관계 이름은 관계 짓기에만, 그리고 반드시 있어야 한다')
  }
  if (relationName !== undefined) {
    await assertFlaggedIn(transaction, relationName, RelationNameTargetFlags)
    props.relationName = { id: relationName }
  }
  if (comment === undefined) {
    return props
  }
  if (!spec.hasComment) {
    throw new Error('참고사항을 달 수 없는 관계 유형이다')
  }
  await assertFlaggedIn(transaction, comment, CommentTargetFlags)
  props.comment = { id: comment }
  return props
}

async function assertFlaggedIn(
  transaction: IDBTransaction,
  id: string,
  flags: string[],
): Promise<void> {
  const entity = await getEntityIn(transaction, id)
  if (entity?.type !== 'node' || !flags.some((flag) => entity.props[flag] === true)) {
    throw new Error(`관계의 대상이 될 수 없는 개체: ${id}`)
  }
}
