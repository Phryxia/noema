import { describe, expect, it } from 'vitest'
import {
  appendUniqueId,
  checkIsUIMReference,
  checkIsUIMValue,
  collectReferenceIds,
  createEntityId,
  findInvalidPropKey,
  omitKeys,
  omitReferencesTo,
} from './utils'

describe('checkIsUIMReference', () => {
  it('id 문자열 하나만 가진 객체를 레퍼런스로 본다', () => {
    expect(checkIsUIMReference({ id: 'a' })).toBe(true)
  })

  it('다른 키가 섞였거나 id가 문자열이 아니면 레퍼런스가 아니다', () => {
    expect(checkIsUIMReference({ id: 'a', extra: 1 })).toBe(false)
    expect(checkIsUIMReference({ id: 1 })).toBe(false)
    expect(checkIsUIMReference({})).toBe(false)
    expect(checkIsUIMReference(null)).toBe(false)
    expect(checkIsUIMReference('a')).toBe(false)
  })
})

describe('checkIsUIMValue', () => {
  it('문자열, 유한한 수, 불리언, null, 레퍼런스를 받는다', () => {
    expect(checkIsUIMValue('')).toBe(true)
    expect(checkIsUIMValue(0)).toBe(true)
    expect(checkIsUIMValue(false)).toBe(true)
    expect(checkIsUIMValue(null)).toBe(true)
    expect(checkIsUIMValue({ id: 'a' })).toBe(true)
  })

  it('undefined, 배열, 일반 객체, 유한하지 않은 수는 받지 않는다', () => {
    expect(checkIsUIMValue(undefined)).toBe(false)
    expect(checkIsUIMValue(['a'])).toBe(false)
    expect(checkIsUIMValue({ value: 'a' })).toBe(false)
    expect(checkIsUIMValue(Number.NaN)).toBe(false)
    expect(checkIsUIMValue(Number.POSITIVE_INFINITY)).toBe(false)
  })
})

describe('findInvalidPropKey', () => {
  it('모든 값이 유효하면 null', () => {
    expect(findInvalidPropKey({ value: 'a', 0: { id: 'e' }, parent: null })).toBeNull()
  })

  it('유효하지 않은 값의 키를 돌려준다', () => {
    expect(findInvalidPropKey({ value: 'a', children: ['b'] })).toBe('children')
  })
})

describe('collectReferenceIds', () => {
  it('레퍼런스의 id만 중복 없이 모은다', () => {
    const props = { value: 'a', next: { id: 'e1' }, prev: { id: 'e2' }, again: { id: 'e1' } }
    expect(collectReferenceIds(props)).toEqual(['e1', 'e2'])
  })

  it('레퍼런스처럼 생긴 문자열은 세지 않는다', () => {
    expect(collectReferenceIds({ next: 'e1' })).toEqual([])
  })
})

describe('omitReferencesTo', () => {
  it('해당 id를 가리키는 키만 지운다', () => {
    const props = { value: 'e1', next: { id: 'e1' }, prev: { id: 'e2' }, 0: { id: 'e1' } }
    expect(omitReferencesTo(props, 'e1')).toEqual({ value: 'e1', prev: { id: 'e2' } })
  })
})

describe('omitKeys', () => {
  it('주어진 키만 지우고 수 키와 문자열 키를 같게 본다', () => {
    const props = { value: 'a', 0: 'x', 1: 'y', next: { id: 'e1' } }
    expect(omitKeys(props, [0, 'next', 'none'])).toEqual({ value: 'a', 1: 'y' })
  })
})

describe('createEntityId', () => {
  it('16진수 열두 자를 만들고 매번 다르다', () => {
    const ids = Array.from({ length: 100 }, () => createEntityId())
    expect(ids.every((id) => /^[0-9a-f]{12}$/.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(100)
  })
})

describe('appendUniqueId', () => {
  it('없는 id는 뒤에 더하고 있는 id는 그대로 둔다', () => {
    expect(appendUniqueId(['a'], 'b')).toEqual(['a', 'b'])
    expect(appendUniqueId(['a', 'b'], 'a')).toEqual(['a', 'b'])
  })
})
