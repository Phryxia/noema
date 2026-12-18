import type { UIMProps, UniversalNode } from '../types'
import { addNodeIn, deleteNodeIn, getEntityIn, removePropsIn, setPropsIn } from '../universalTx'
import { TextNodeSpecs } from './consts'
import type { TextNodeKind, UniversalText } from './types'

export async function addTextNodeIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  value: string,
  source: string,
  createdAt: Date,
): Promise<string> {
  const spec = TextNodeSpecs[kind]
  if (!value) {
    throw new Error(spec.emptyMessage)
  }
  const props: UIMProps = {
    [spec.flagKey]: true,
    value,
    [spec.createdAtKey]: createdAt.toISOString(),
  }
  if (source) {
    props.source = source
  }
  const node = await addNodeIn(transaction, props)
  return node.id
}

export async function updateTextNodeIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  id: string,
  value: string,
  source: string,
  modifiedAt: Date,
): Promise<boolean> {
  if (!value) {
    throw new Error(TextNodeSpecs[kind].emptyMessage)
  }
  if (!(await getTextNodeIn(transaction, kind, id))) {
    return false
  }
  const props: UIMProps = { value, modifiedAt: modifiedAt.toISOString() }
  if (source) {
    props.source = source
  }
  await setPropsIn(transaction, id, props)
  if (!source) {
    await removePropsIn(transaction, id, ['source'])
  }
  return true
}

export async function deleteTextNodeIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  id: string,
): Promise<boolean> {
  if (!(await getTextNodeIn(transaction, kind, id))) {
    return false
  }
  await deleteNodeIn(transaction, id)
  return true
}

export async function readTextIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  id: string,
): Promise<UniversalText | null> {
  const node = await getTextNodeIn(transaction, kind, id)
  if (!node) {
    return null
  }
  const { props } = node
  const text: UniversalText = {
    id,
    value: String(props.value),
    createdAt: new Date(String(props[TextNodeSpecs[kind].createdAtKey])),
  }
  if (typeof props.modifiedAt === 'string') {
    text.modifiedAt = new Date(props.modifiedAt)
  }
  if (typeof props.source === 'string') {
    text.source = props.source
  }
  return text
}

async function getTextNodeIn(
  transaction: IDBTransaction,
  kind: TextNodeKind,
  id: string,
): Promise<UniversalNode | undefined> {
  const entity = await getEntityIn(transaction, id)
  if (entity?.type !== 'node' || entity.props[TextNodeSpecs[kind].flagKey] !== true) {
    return undefined
  }
  return entity
}
