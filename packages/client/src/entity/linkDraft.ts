import type { EntityLinks } from '../uim/entityTx'
import type { UniversalEntity } from '../uim/types'
import type { LinkField, LinkTarget } from './types'

export function createLinkFields(entity: UniversalEntity): LinkField[] {
  if (entity.type === 'edge') {
    return [
      { label: 'from', ids: [entity.from], isList: false },
      { label: 'to', ids: [entity.to], isList: false },
    ]
  }
  return [
    { label: 'inlets', ids: entity.inlets, isList: true },
    { label: 'outlets', ids: entity.outlets, isList: true },
  ]
}

export function setLink(fields: LinkField[], target: LinkTarget, id: string): LinkField[] {
  return fields.map((field) => {
    if (field.label !== target.label) {
      return field
    }
    if (target.index === null) {
      return { ...field, ids: field.ids.concat(id) }
    }
    return { ...field, ids: field.ids.map((current, i) => (i === target.index ? id : current)) }
  })
}

export function removeLink(fields: LinkField[], target: LinkTarget): LinkField[] {
  return fields.map((field) =>
    field.label === target.label
      ? { ...field, ids: field.ids.filter((_id, i) => i !== target.index) }
      : field,
  )
}

export function checkIsSameLinks(left: LinkField[], right: LinkField[]): boolean {
  return JSON.stringify(toEntityLinks(left)) === JSON.stringify(toEntityLinks(right))
}

export function toEntityLinks(fields: LinkField[]): EntityLinks {
  return Object.fromEntries(fields.map(({ label, ids }) => [label, ids]))
}
