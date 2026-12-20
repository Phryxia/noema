import type { UIMProps, UIMValueType } from '../uim/types'
import { checkIsUIMReference } from '../uim/utils'
import type { PropDraft, PropType } from './types'

const BooleanTexts = ['true', 'false']

export function createPropDrafts(props: UIMProps): PropDraft[] {
  return Object.entries(props).map(([key, value], rowId) => ({
    rowId,
    key,
    type: getPropType(value),
    text: formatValue(value),
  }))
}

export function createEmptyDraft(rowId: number): PropDraft {
  return { rowId, key: '', type: 'string', text: '' }
}

export function convertDraftType(draft: PropDraft, type: PropType): PropDraft {
  if (type === 'null') {
    return { ...draft, type, text: '' }
  }
  if (type === 'boolean') {
    return { ...draft, type, text: BooleanTexts.includes(draft.text) ? draft.text : 'false' }
  }
  return { ...draft, type }
}

export function parseDraftValue({ type, text }: PropDraft): UIMValueType | undefined {
  switch (type) {
    case 'string':
      return text
    case 'null':
      return null
    case 'boolean':
      return BooleanTexts.includes(text) ? text === 'true' : undefined
    case 'reference':
      return text ? { id: text } : undefined
    case 'number':
      return text.trim() && Number.isFinite(Number(text)) ? Number(text) : undefined
  }
}

export function findInvalidRowIds(drafts: PropDraft[]): Set<number> {
  const keyCounts = new Map<string, number>()
  for (const { key } of drafts) {
    keyCounts.set(key, (keyCounts.get(key) ?? 0) + 1)
  }
  const invalid = drafts.filter(
    (draft) =>
      !draft.key || keyCounts.get(draft.key) !== 1 || parseDraftValue(draft) === undefined,
  )
  return new Set(invalid.map((draft) => draft.rowId))
}

export function parsePropDrafts(drafts: PropDraft[]): UIMProps | null {
  if (findInvalidRowIds(drafts).size) {
    return null
  }
  const props: UIMProps = {}
  for (const draft of drafts) {
    props[draft.key] = parseDraftValue(draft) ?? null
  }
  return props
}

export function checkIsSameProps(left: UIMProps, right: UIMProps): boolean {
  return serializeProps(left) === serializeProps(right)
}

function serializeProps(props: UIMProps): string {
  const entries = Object.entries(props).sort(([left], [right]) => (left < right ? -1 : 1))
  return JSON.stringify(entries)
}

function getPropType(value: UIMValueType): PropType {
  if (value === null) {
    return 'null'
  }
  if (checkIsUIMReference(value)) {
    return 'reference'
  }
  switch (typeof value) {
    case 'number':
      return 'number'
    case 'boolean':
      return 'boolean'
    default:
      return 'string'
  }
}

function formatValue(value: UIMValueType): string {
  if (value === null) {
    return ''
  }
  return checkIsUIMReference(value) ? value.id : String(value)
}
