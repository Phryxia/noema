import type { UIMKeyType, UIMProps, UIMReference, UIMValueType } from './types'

const ENTITY_ID_BYTES = 6

export function checkIsUIMReference(value: unknown): value is UIMReference {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  return Object.keys(value).length === 1 && 'id' in value && typeof value.id === 'string'
}

export function checkIsUIMValue(value: unknown): value is UIMValueType {
  if (value === null) {
    return true
  }
  switch (typeof value) {
    case 'string':
    case 'boolean':
      return true
    case 'number':
      return Number.isFinite(value)
    default:
      return checkIsUIMReference(value)
  }
}

export function findInvalidPropKey(props: Record<string, unknown>): string | null {
  const invalid = Object.entries(props).find(([, value]) => !checkIsUIMValue(value))
  return invalid ? invalid[0] : null
}

export function collectReferenceIds(props: UIMProps): string[] {
  const ids = Object.values(props)
    .filter(checkIsUIMReference)
    .map((reference) => reference.id)
  return Array.from(new Set(ids))
}

export function omitReferencesTo(props: UIMProps, id: string): UIMProps {
  return Object.fromEntries(
    Object.entries(props).filter(([, value]) => !checkIsUIMReference(value) || value.id !== id),
  )
}

export function omitKeys(props: UIMProps, keys: UIMKeyType[]): UIMProps {
  const omitted = new Set(keys.map(String))
  return Object.fromEntries(Object.entries(props).filter(([key]) => !omitted.has(key)))
}

export function appendUniqueId(ids: string[], id: string): string[] {
  if (ids.includes(id)) {
    return ids
  }
  return ids.concat(id)
}

export function createEntityId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(ENTITY_ID_BYTES))
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
