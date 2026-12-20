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

describe('rewriteLegacyPaths', () => {
  it('문장, 문서, 관계의 번호 경로를 id 경로로 바꾼다', () => {
    expect(rewriteLegacyPaths('[a](/sentence/30) /document/3, /relation/11.', find)).toBe(
      '[a](/sentence/aaaaaaaaaaaa) /document/bbbbbbbbbbbb, /relation/cccccccccccc.',
    )
  })

  it('앞에 주소가 붙은 경로도 바꾼다', () => {
    expect(rewriteLegacyPaths('https://example.com/noema/sentence/30', find)).toBe(
      'https://example.com/noema/sentence/aaaaaaaaaaaa',
    )
  })

  it('대응이 없는 번호는 그대로 둔다', () => {
    expect(rewriteLegacyPaths('/sentence/31 /word/30', find)).toBe('/sentence/31 /word/30')
  })

  it('번호 뒤에 글자가 이어지면 바꾸지 않는다', () => {
    expect(rewriteLegacyPaths('/sentence/30ab12cd34ef /sentence/301', find)).toBe(
      '/sentence/30ab12cd34ef /sentence/301',
    )
  })

  it('다시 돌려도 같다', () => {
    const once = rewriteLegacyPaths('/sentence/30', find)
    expect(rewriteLegacyPaths(once, find)).toBe(once)
  })
})
