import { describe, expect, it } from 'vitest'
import {
  checkIsSameLinks,
  createLinkFields,
  removeLink,
  setLink,
  toEntityLinks,
} from './linkDraft'
import type { UniversalEntity } from '../uim/types'

const node: UniversalEntity = {
  id: 'n',
  type: 'node',
  props: {},
  inlets: ['a', 'b'],
  outlets: [],
}
const edge: UniversalEntity = { id: 'e', type: 'edge', props: {}, from: 'a', to: 'b' }

describe('linkDraft', () => {
  it('간선은 from, to 를 하나씩, 정점은 inlets, outlets 를 목록으로 만든다', () => {
    expect(createLinkFields(edge).map(({ label, isList }) => [label, isList])).toEqual([
      ['from', false],
      ['to', false],
    ])
    expect(toEntityLinks(createLinkFields(node))).toEqual({ inlets: ['a', 'b'], outlets: [] })
  })

  it('자리를 바꾸고, 끝에 더하고, 뺀다', () => {
    const fields = createLinkFields(node)
    const replaced = setLink(fields, { label: 'inlets', index: 1 }, 'c')
    const added = setLink(replaced, { label: 'outlets', index: null }, 'd')
    const removed = removeLink(added, { label: 'inlets', index: 0 })
    expect(toEntityLinks(removed)).toEqual({ inlets: ['c'], outlets: ['d'] })
    expect(checkIsSameLinks(fields, removed)).toBe(false)
    expect(checkIsSameLinks(fields, createLinkFields(node))).toBe(true)
  })

  it('간선의 끝을 바꾼다', () => {
    const fields = setLink(createLinkFields(edge), { label: 'to', index: 0 }, 'c')
    expect(toEntityLinks(fields)).toEqual({ from: ['a'], to: ['c'] })
  })
})
