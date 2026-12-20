import { describe, expect, it } from 'vitest'
import {
  checkIsSameProps,
  convertDraftType,
  createPropDrafts,
  findInvalidRowIds,
  parsePropDrafts,
} from './propDraft'
import type { UIMProps } from '../uim/types'

const Props: UIMProps = {
  value: 'apple',
  count: 3,
  isWord: true,
  nothing: null,
  parent: { id: 'aaaaaaaaaaaa' },
}

describe('propDraft', () => {
  it('속성을 초안으로 바꿨다가 되돌리면 같다', () => {
    const drafts = createPropDrafts(Props)
    expect(drafts.map((draft) => draft.type)).toEqual([
      'string',
      'number',
      'boolean',
      'null',
      'reference',
    ])
    expect(parsePropDrafts(drafts)).toEqual(Props)
  })

  it('빈 키, 겹친 키, 값이 맞지 않는 행을 찾는다', () => {
    const drafts = [
      { rowId: 0, key: '', type: 'string' as const, text: 'a' },
      { rowId: 1, key: 'same', type: 'string' as const, text: 'a' },
      { rowId: 2, key: 'same', type: 'string' as const, text: 'b' },
      { rowId: 3, key: 'count', type: 'number' as const, text: 'abc' },
      { rowId: 4, key: 'parent', type: 'reference' as const, text: '' },
      { rowId: 5, key: 'ok', type: 'number' as const, text: '1.5' },
    ]
    expect(Array.from(findInvalidRowIds(drafts))).toEqual([0, 1, 2, 3, 4])
    expect(parsePropDrafts(drafts)).toBeNull()
  })

  it('타입을 바꾸면 값의 글자를 타입에 맞춘다', () => {
    const draft = { rowId: 0, key: 'k', type: 'string' as const, text: 'abc' }
    expect(convertDraftType(draft, 'boolean').text).toBe('false')
    expect(convertDraftType(draft, 'null').text).toBe('')
    expect(convertDraftType(draft, 'reference').text).toBe('abc')
  })

  it('키 순서가 달라도 같은 속성으로 본다', () => {
    expect(checkIsSameProps({ a: 1, b: 'x' }, { b: 'x', a: 1 })).toBe(true)
    expect(checkIsSameProps({ a: 1 }, { a: '1' })).toBe(false)
  })
})
