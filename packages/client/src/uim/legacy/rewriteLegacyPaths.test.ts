import { describe, expect, it } from 'vitest'
import { rewriteLegacyPaths } from './rewriteLegacyPaths'
import type { LegacyKind } from './types'

const Mapped: Record<string, string> = {
  'sentence:30': 'aaaaaaaaaaaa',
  'document:3': 'bbbbbbbbbbbb',
  'relation:11': 'cccccccccccc',
}

function find(kind: LegacyKind, legacyId: number): string | undefined {
  return Mapped[`${kind}:${legacyId}`]
}

function checkIsOwn(address: string): boolean {
  return address.startsWith('https://own.example')
}

function rewrite(text: string): string {
  return rewriteLegacyPaths(text, find, checkIsOwn)
}

describe('rewriteLegacyPaths', () => {
  it('문장, 문서, 관계의 번호 경로를 id 경로로 바꾼다', () => {
    expect(rewrite('[a](/sentence/30) /document/3, 관계/relation/11.')).toBe(
      '[a](/sentence/aaaaaaaaaaaa) /document/bbbbbbbbbbbb, 관계/relation/cccccccccccc.',
    )
  })

  it('이 앱의 주소가 붙은 경로는 바꾼다', () => {
    expect(rewrite('https://own.example/noema/sentence/30')).toBe(
      'https://own.example/noema/sentence/aaaaaaaaaaaa',
    )
  })

  it('다른 사이트의 주소는 바꾸지 않는다', () => {
    const text = '[a](https://other.example/sentence/30) other.example/document/3'
    expect(rewrite(text)).toBe(text)
  })

  it('대응이 없는 번호는 그대로 둔다', () => {
    expect(rewrite('/sentence/31')).toBe('/sentence/31')
  })

  it('번호 뒤에 글자가 이어지면 바꾸지 않는다', () => {
    expect(rewrite('/sentence/30ab12cd34ef /sentence/301')).toBe(
      '/sentence/30ab12cd34ef /sentence/301',
    )
  })

  it('다시 돌려도 같다', () => {
    const once = rewrite('/sentence/30')
    expect(rewrite(once)).toBe(once)
  })
})
